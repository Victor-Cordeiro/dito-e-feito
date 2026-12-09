// Roda em um processo separado (utilityProcess): carregar o modelo e transcrever ocupa a CPU por
// um bom tempo, e a janela do app não pode travar enquanto isso.
import { closeSync, fstatSync, openSync, readSync } from 'fs'
import { OfflineRecognizer, Vad } from 'sherpa-onnx-node'
import {
  RECORDING_SAMPLE_RATE,
  TRACK_NAMES,
  type TrackName,
  type TranscriptSegment
} from '../../shared/types'
import { SpeechJoiner, splitBlock, toParagraphs, type SpeechBlock } from './cleanup'
import type { TranscriptionJob, WorkerMessage } from './protocol'
import { separateSpeakers, speakerAt, type FoundSpeaker } from './speakers'

/** Parte do progresso que cabe à separação de vozes, quando ela roda. */
const SPEAKERS_SHARE = 0.5

const WAV_HEADER_BYTES = 44
const VAD_WINDOW = 512
/** Quantas amostras são lidas do disco por vez (1 segundo). */
const READ_SAMPLES = RECORDING_SAMPLE_RATE

function send(message: WorkerMessage): void {
  process.parentPort.postMessage(message)
}

function createRecognizer(job: TranscriptionJob): OfflineRecognizer {
  return new OfflineRecognizer({
    featConfig: { sampleRate: RECORDING_SAMPLE_RATE, featureDim: 80 },
    modelConfig: {
      transducer: {
        encoder: job.model.encoder,
        decoder: job.model.decoder,
        joiner: job.model.joiner
      },
      tokens: job.model.tokens,
      numThreads: job.numThreads,
      provider: 'cpu',
      debug: 0
    }
  })
}

/** O detector de voz separa os trechos com fala; silêncio não é enviado ao modelo. */
function createVad(job: TranscriptionJob): Vad {
  return new Vad(
    {
      sileroVad: {
        model: job.model.vad,
        threshold: 0.5,
        minSilenceDuration: 0.5,
        minSpeechDuration: 0.25,
        windowSize: VAD_WINDOW,
        // Trechos longos demais são cortados: o modelo perde qualidade em falas muito longas.
        maxSpeechDuration: 30
      },
      sampleRate: RECORDING_SAMPLE_RATE,
      numThreads: 1,
      provider: 'cpu',
      debug: 0
    },
    60
  )
}

function transcribeTrack(
  track: TrackName,
  path: string,
  job: TranscriptionJob,
  recognizer: OfflineRecognizer,
  whoSpeaks: (time: number) => string,
  onBytes: (bytes: number) => void
): TranscriptSegment[] {
  const segments: TranscriptSegment[] = []
  const vad = createVad(job)

  const decode = (block: SpeechBlock): void => {
    const stream = recognizer.createStream()
    stream.acceptWaveform({ samples: block.samples, sampleRate: RECORDING_SAMPLE_RATE })
    recognizer.decode(stream)
    const result = recognizer.getResult(stream)
    segments.push(...splitBlock(block, track, result.tokens, result.timestamps, whoSpeaks))
  }

  // Os trechos do detector de voz são juntados antes de ir ao modelo: trecho curto e sozinho
  // é onde o modelo mais erra o idioma.
  const joiner = new SpeechJoiner(decode)

  const drain = (): void => {
    while (!vad.isEmpty()) {
      // `false` devolve uma cópia das amostras, que pode ficar guardada até o bloco fechar.
      joiner.push(vad.front(false))
      vad.pop()
    }
  }

  // Lê o arquivo aos poucos para não carregar uma reunião inteira na memória.
  const file = openSync(path, 'r')
  try {
    const bytes = Buffer.alloc(READ_SAMPLES * 2)
    let position = WAV_HEADER_BYTES
    let pending = new Float32Array(0)

    for (;;) {
      const read = readSync(file, bytes, 0, bytes.length, position)
      if (read < 2) break
      position += read
      onBytes(read)

      const count = read >> 1
      const samples = new Float32Array(pending.length + count)
      samples.set(pending)
      for (let i = 0; i < count; i++) {
        samples[pending.length + i] = bytes.readInt16LE(i * 2) / 0x8000
      }

      let offset = 0
      for (; offset + VAD_WINDOW <= samples.length; offset += VAD_WINDOW) {
        vad.acceptWaveform(samples.subarray(offset, offset + VAD_WINDOW))
        drain()
      }
      pending = samples.slice(offset)
    }

    vad.flush()
    drain()
    joiner.flush()
  } finally {
    closeSync(file)
  }

  return segments
}

function fileBytes(path: string): number {
  const file = openSync(path, 'r')
  try {
    return Math.max(0, fstatSync(file).size - WAV_HEADER_BYTES)
  } finally {
    closeSync(file)
  }
}

/** Lê uma trilha inteira; a separação de vozes precisa do áudio todo de uma vez. */
function readTrack(path: string): Float32Array {
  const file = openSync(path, 'r')
  try {
    const bytes = Buffer.alloc(Math.max(0, fstatSync(file).size - WAV_HEADER_BYTES))
    readSync(file, bytes, 0, bytes.length, WAV_HEADER_BYTES)
    const samples = new Float32Array(bytes.length >> 1)
    for (let i = 0; i < samples.length; i++) samples[i] = bytes.readInt16LE(i * 2) / 0x8000
    return samples
  } finally {
    closeSync(file)
  }
}

function run(job: TranscriptionJob): { segments: TranscriptSegment[]; speakers: FoundSpeaker[] } {
  const share = job.voices ? SPEAKERS_SHARE : 0
  const totalBytes = TRACK_NAMES.reduce((sum, track) => sum + fileBytes(job.tracks[track]), 0)
  let doneBytes = 0
  let lastReported = 0

  const report = (fraction: number): void => {
    if (fraction - lastReported >= 0.01 || fraction === 1) {
      lastReported = fraction
      send({ type: 'progress', fraction })
    }
  }
  const onBytes = (bytes: number): void => {
    doneBytes += bytes
    report(share + (1 - share) * (totalBytes > 0 ? doneBytes / totalBytes : 1))
  }

  // Primeiro separa as vozes da trilha dos outros, para saber quem fala em cada momento.
  let voices: FoundSpeaker[] = []
  let whoSpeaksInSystem: (time: number) => string = () => 'outros'
  if (job.voices) {
    const separated = separateSpeakers(
      readTrack(job.tracks.sistema),
      job.voices,
      job.numThreads,
      job.team
    )
    if (separated.turns.length > 0) {
      voices = separated.speakers
      whoSpeaksInSystem = (time: number): string => speakerAt(separated.turns, time) ?? 'outros'
    }
    report(share)
  }

  const recognizer = createRecognizer(job)
  const whoSpeaks: Record<TrackName, (time: number) => string> = {
    microfone: () => 'eu',
    sistema: whoSpeaksInSystem
  }
  const segments = TRACK_NAMES.flatMap((track) =>
    transcribeTrack(track, job.tracks[track], job, recognizer, whoSpeaks[track], onBytes)
  )

  // Só ficam as vozes que disseram alguma coisa reconhecível.
  const spoken = new Map<string, number>()
  for (const s of segments) spoken.set(s.speaker, (spoken.get(s.speaker) ?? 0) + s.end - s.start)
  const extra = ['eu', 'outros']
    .filter((key) => spoken.has(key))
    .map((key) => ({ key, seconds: spoken.get(key)!, voiceprint: null, personId: null }))
  const speakers = [...extra, ...voices.filter((voice) => spoken.has(voice.key))]

  // Intercala as duas trilhas na ordem em que as falas aconteceram e junta em parágrafos.
  return { segments: toParagraphs(segments.sort((a, b) => a.start - b.start)), speakers }
}

process.parentPort.once('message', (event: { data: TranscriptionJob }) => {
  try {
    send({ type: 'done', ...run(event.data) })
  } catch (error) {
    send({ type: 'error', message: error instanceof Error ? error.message : String(error) })
  }
})
