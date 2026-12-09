// Separação de vozes da trilha "sistema" (onde estão todos os outros participantes) e
// reconhecimento das pessoas da equipe pela voz. Roda no processo que transcreve.
import { OfflineSpeakerDiarization, SpeakerEmbeddingExtractor } from 'sherpa-onnx-node'
import { RECORDING_SAMPLE_RATE } from '../../shared/types'
import {
  blend,
  findPerson,
  normalize,
  SAME_PERSON_SIMILARITY,
  similarity,
  type TeamVoice,
  type Voiceprint
} from '../voiceprints'

const SR = RECORDING_SAMPLE_RATE

/**
 * Limite de agrupamento do sherpa-onnx. Em qualquer valor ele devolve muitos grupos pequenos
 * (96 "vozes" numa reunião de 3 pessoas com o padrão 0,5), então o agrupamento final é feito
 * abaixo, pelas impressões de voz.
 */
const CLUSTERING_THRESHOLD = 0.9
/** Um grupo com menos fala que isso não vira uma voz própria: é encaixado na mais parecida. */
const MIN_VOICE_SECONDS = 8
/** Um fragmento curto só é encaixado pela voz se for pelo menos isso parecido. */
const ABSORB_SIMILARITY = 0.5
/** Quanto áudio usar para calcular a impressão de voz de um grupo. */
const MAX_EMBED_SECONDS = 60
const MIN_EMBED_SECONDS = 1.5

export interface VoiceModelPaths {
  segmentation: string
  embedding: string
}

/** Um intervalo em que uma voz fala, em segundos. */
export interface SpeakerTurn {
  start: number
  end: number
  speaker: string
}

export interface FoundSpeaker {
  key: string
  seconds: number
  voiceprint: Voiceprint | null
  /** Pessoa da equipe reconhecida pela voz. */
  personId: string | null
}

interface Group {
  turns: { start: number; end: number }[]
  seconds: number
  voiceprint: Voiceprint | null
}

function createExtractor(paths: VoiceModelPaths, numThreads: number): SpeakerEmbeddingExtractor {
  return new SpeakerEmbeddingExtractor({ model: paths.embedding, numThreads, debug: 0 })
}

/** Impressão de voz de um grupo, calculada com os trechos mais longos dele. */
function voiceprintOf(
  extractor: SpeakerEmbeddingExtractor,
  samples: Float32Array,
  turns: { start: number; end: number }[]
): Voiceprint | null {
  const longest = [...turns].sort((a, b) => b.end - b.start - (a.end - a.start))
  const parts: Float32Array[] = []
  let total = 0
  for (const turn of longest) {
    if (total >= MAX_EMBED_SECONDS * SR) break
    const part = samples.subarray(Math.floor(turn.start * SR), Math.floor(turn.end * SR))
    parts.push(part)
    total += part.length
  }
  if (total < MIN_EMBED_SECONDS * SR) return null

  const audio = new Float32Array(total)
  let offset = 0
  for (const part of parts) {
    audio.set(part, offset)
    offset += part.length
  }

  const stream = extractor.createStream()
  stream.acceptWaveform({ samples: audio, sampleRate: SR })
  stream.inputFinished()
  if (!extractor.isReady(stream)) return null
  return normalize(extractor.compute(stream, false))
}

/** Junta os grupos cujas vozes são da mesma pessoa, sempre o par mais parecido primeiro. */
function mergeSimilar(groups: Group[]): Group[] {
  const result = [...groups]
  for (;;) {
    let best: { i: number; j: number; score: number } | null = null
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        const a = result[i].voiceprint
        const b = result[j].voiceprint
        if (!a || !b) continue
        const score = similarity(a, b)
        if (score >= SAME_PERSON_SIMILARITY && (!best || score > best.score)) best = { i, j, score }
      }
    }
    if (!best) return result

    const a = result[best.i]
    const b = result[best.j]
    result[best.i] = {
      turns: [...a.turns, ...b.turns],
      seconds: a.seconds + b.seconds,
      voiceprint: blend(a.voiceprint!, a.seconds, b.voiceprint!, b.seconds)
    }
    result.splice(best.j, 1)
  }
}

/** Distância no tempo entre um trecho e a fala mais próxima de um grupo. */
function timeDistance(turn: { start: number; end: number }, group: Group): number {
  let best = Infinity
  for (const other of group.turns) {
    const gap = Math.max(0, other.start - turn.end, turn.start - other.end)
    if (gap < best) best = gap
  }
  return best
}

/**
 * Separa as vozes da trilha e diz quem fala em cada momento. As vozes saem em ordem de primeira
 * fala (`v1`, `v2`...), e cada uma é comparada com as pessoas da equipe.
 */
export function separateSpeakers(
  samples: Float32Array,
  paths: VoiceModelPaths,
  numThreads: number,
  team: TeamVoice[]
): { turns: SpeakerTurn[]; speakers: FoundSpeaker[] } {
  const diarization = new OfflineSpeakerDiarization({
    segmentation: { pyannote: { model: paths.segmentation }, numThreads, debug: 0 },
    embedding: { model: paths.embedding, numThreads, debug: 0 },
    clustering: { numClusters: -1, threshold: CLUSTERING_THRESHOLD },
    minDurationOn: 0.3,
    minDurationOff: 0.5
  })
  const raw = diarization.process(samples)
  if (raw.length === 0) return { turns: [], speakers: [] }

  const extractor = createExtractor(paths, numThreads)
  const byCluster = new Map<number, Group>()
  for (const segment of raw) {
    const group = byCluster.get(segment.speaker) ?? { turns: [], seconds: 0, voiceprint: null }
    group.turns.push({ start: segment.start, end: segment.end })
    group.seconds += segment.end - segment.start
    byCluster.set(segment.speaker, group)
  }
  for (const group of byCluster.values()) {
    group.voiceprint = voiceprintOf(extractor, samples, group.turns)
  }

  const merged = mergeSimilar([...byCluster.values()])
  let voices = merged.filter((g) => g.voiceprint && g.seconds >= MIN_VOICE_SECONDS)
  if (voices.length === 0) {
    // Ninguém falou o bastante para ter voz própria: tudo vira uma voz só.
    const all = merged.flatMap((g) => g.turns)
    voices = [
      {
        turns: all,
        seconds: merged.reduce((sum, g) => sum + g.seconds, 0),
        voiceprint: voiceprintOf(extractor, samples, all)
      }
    ]
  } else {
    // Fragmentos curtos vão para a voz mais parecida ou, se não der para comparar, para a voz
    // que fala mais perto deles no tempo.
    for (const fragment of merged.filter((g) => !voices.includes(g))) {
      let target: Group | null = null
      if (fragment.voiceprint) {
        let bestScore = ABSORB_SIMILARITY
        for (const voice of voices) {
          const score = similarity(fragment.voiceprint, voice.voiceprint!)
          if (score >= bestScore) {
            bestScore = score
            target = voice
          }
        }
      }
      for (const turn of fragment.turns) {
        const destination =
          target ??
          voices.reduce((a, b) => (timeDistance(turn, a) <= timeDistance(turn, b) ? a : b))
        destination.turns.push(turn)
        destination.seconds += turn.end - turn.start
      }
    }
  }

  const ordered = voices
    .map((voice) => ({ voice, first: Math.min(...voice.turns.map((t) => t.start)) }))
    .sort((a, b) => a.first - b.first)
    .map(({ voice }) => voice)

  const speakers: FoundSpeaker[] = ordered.map((voice, index) => ({
    key: `v${index + 1}`,
    seconds: voice.seconds,
    voiceprint: voice.voiceprint,
    personId: voice.voiceprint ? (findPerson(voice.voiceprint, team)?.id ?? null) : null
  }))

  const turns = ordered
    .flatMap((voice, index) => voice.turns.map((t) => ({ ...t, speaker: `v${index + 1}` })))
    .sort((a, b) => a.start - b.start)

  return { turns, speakers }
}

/** Quem estava falando no instante `time`: o intervalo que o contém ou o mais próximo. */
export function speakerAt(turns: SpeakerTurn[], time: number): string | null {
  if (turns.length === 0) return null
  // Busca binária pelo último intervalo que começa até `time`.
  let low = 0
  let high = turns.length - 1
  while (low < high) {
    const mid = (low + high + 1) >> 1
    if (turns[mid].start <= time) low = mid
    else high = mid - 1
  }

  let best = turns[low]
  let bestDistance = Infinity
  // Intervalos podem se sobrepor; olha os vizinhos para achar o que contém ou o mais perto.
  for (let i = Math.max(0, low - 3); i <= Math.min(turns.length - 1, low + 1); i++) {
    const turn = turns[i]
    const distance = Math.max(0, turn.start - time, time - turn.end)
    if (distance < bestDistance) {
      bestDistance = distance
      best = turn
    }
  }
  return best.speaker
}
