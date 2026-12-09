// Regras que deixam a transcrição legível: juntar trechos de fala antes de enviar ao modelo,
// dividir o texto entre as vozes, descartar o que é só "hum" e agrupar falas seguidas da mesma
// pessoa em parágrafos. Não depende do Electron nem do modelo.
import { RECORDING_SAMPLE_RATE, type TranscriptSegment } from '../../shared/types'

const SECOND = RECORDING_SAMPLE_RATE

/** Pausa curta o bastante para ser a mesma frase continuando. */
const JOIN_GAP = 1.0 * SECOND
/**
 * Trecho com menos fala que isso dá pouco contexto ao modelo, que então "chuta" o idioma
 * (era a origem de frases como "How day." e "J'en bat te." no meio de reuniões em português).
 */
const SHORT_SPEECH = 2.0 * SECOND
/** Até que distância um trecho curto procura um vizinho para se juntar. */
const SHORT_JOIN_GAP = 3.0 * SECOND
/** Tamanho máximo de um bloco enviado ao modelo. */
const MAX_BLOCK = 25 * SECOND
/** A pausa real entre dois trechos juntados é encurtada para este silêncio. */
const JOIN_SILENCE = Math.round(0.3 * SECOND)

/** Trecho de fala devolvido pelo detector de voz; as posições são em amostras. */
export interface SpeechChunk {
  start: number
  samples: Float32Array
}

/** Onde cada trecho juntado está dentro do bloco e na gravação, em amostras. */
interface BlockPart {
  offset: number
  start: number
  length: number
}

/** Bloco pronto para o modelo: um ou mais trechos de fala juntados. */
export interface SpeechBlock {
  /** Início e fim reais na gravação, em segundos. */
  start: number
  end: number
  samples: Float32Array
  parts: BlockPart[]
}

/**
 * Converte um instante dentro do bloco (como o modelo o vê, com as pausas encurtadas) no
 * instante real da gravação, em segundos.
 */
export function blockTimeToRecording(block: SpeechBlock, seconds: number): number {
  const position = seconds * SECOND
  let part = block.parts[0]
  for (const candidate of block.parts) {
    if (candidate.offset <= position) {
      part = candidate
      continue
    }
    // Entre dois trechos há um silêncio encurtado. O modelo marca a palavra uns décimos antes
    // de ela soar, então algo que cai nesse silêncio é o começo do trecho seguinte, que muitas
    // vezes é de outra pessoa.
    if (position > part.offset + part.length) return candidate.start / SECOND
    break
  }
  const inside = Math.min(Math.max(position - part.offset, 0), part.length)
  return (part.start + inside) / SECOND
}

/**
 * Recebe os trechos de fala na ordem em que o detector os entrega e devolve blocos maiores:
 * junta trechos separados por pausas curtas e não deixa trecho curto sozinho quando há um
 * vizinho por perto.
 */
export class SpeechJoiner {
  private parts: Float32Array[] = []
  private map: BlockPart[] = []
  private start = 0
  /** Fim real, em amostras, do último trecho juntado. */
  private end = 0
  /** Amostras acumuladas no bloco, contando os silêncios encurtados. */
  private length = 0
  /** Amostras de fala no bloco, sem os silêncios. */
  private speech = 0

  constructor(private readonly emit: (block: SpeechBlock) => void) {}

  push(chunk: SpeechChunk): void {
    if (this.parts.length > 0) {
      const gap = Math.max(0, chunk.start - this.end)
      const silence = Math.min(gap, JOIN_SILENCE)
      const fits = this.length + silence + chunk.samples.length <= MAX_BLOCK
      const short = this.speech < SHORT_SPEECH || chunk.samples.length < SHORT_SPEECH

      if (fits && (gap <= JOIN_GAP || (short && gap <= SHORT_JOIN_GAP))) {
        if (silence > 0) this.parts.push(new Float32Array(silence))
        this.map.push({
          offset: this.length + silence,
          start: chunk.start,
          length: chunk.samples.length
        })
        this.parts.push(chunk.samples)
        this.length += silence + chunk.samples.length
        this.speech += chunk.samples.length
        this.end = chunk.start + chunk.samples.length
        return
      }
      this.flush()
    }

    this.parts = [chunk.samples]
    this.map = [{ offset: 0, start: chunk.start, length: chunk.samples.length }]
    this.start = chunk.start
    this.end = chunk.start + chunk.samples.length
    this.length = chunk.samples.length
    this.speech = chunk.samples.length
  }

  /** Entrega o bloco em formação. Chame ao fim da trilha. */
  flush(): void {
    if (this.parts.length === 0) return

    const samples = new Float32Array(this.length)
    let offset = 0
    for (const part of this.parts) {
      samples.set(part, offset)
      offset += part.length
    }
    const parts = this.map
    this.parts = []
    this.map = []
    this.emit({ start: this.start / SECOND, end: this.end / SECOND, samples, parts })
  }
}

/** Sons que, sozinhos, não dizem nada. "Sim", "não", "ok" e "yeah" ficam: são respostas. */
const FILLERS = new Set([
  'ah',
  'ahn',
  'eh',
  'éh',
  'hã',
  'hm',
  'hmm',
  'hum',
  'mm',
  'mmm',
  'oh',
  'uh',
  'uhm',
  'um',
  'ãh'
])

function isFillerOnly(text: string): boolean {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
  return words.every((word) => FILLERS.has(word))
}

/**
 * Tira as frases que são só "hum", "ah" e parecidos. Com os trechos juntados, um "Hum." solto
 * acaba no mesmo bloco de uma frase de verdade ("Bom dia, pessoal. Hum."), então a limpeza é
 * frase a frase. Um "ah" no meio de uma frase fica.
 */
export function removeFillers(text: string): string {
  return text
    .split(/(?<=[.!?…])\s+/)
    .filter((sentence) => !isFillerOnly(sentence))
    .join(' ')
    .trim()
}

interface Word {
  /** Instante real em que a palavra começa, em segundos. */
  start: number
  text: string
  speaker: string
}

/**
 * Divide o texto de um bloco entre as vozes, palavra por palavra, usando o horário de cada
 * pedaço de palavra que o modelo devolve. `speakerAt` diz quem falava num instante da gravação.
 */
export function splitBlock(
  block: SpeechBlock,
  track: TranscriptSegment['track'],
  tokens: string[],
  timestamps: number[],
  speakerAt: (time: number) => string
): TranscriptSegment[] {
  // Pedaços que começam com espaço iniciam uma palavra; os outros continuam a anterior.
  const words: Word[] = []
  tokens.forEach((token, i) => {
    const last = words.at(-1)
    if (last && !token.startsWith(' ')) {
      last.text += token
      return
    }
    const start = blockTimeToRecording(block, timestamps[i] ?? 0)
    words.push({ start, text: token, speaker: speakerAt(start) })
  })

  // Uma palavra sozinha entre falas de outra voz quase sempre é o limite da troca de voz
  // marcado alguns décimos de segundo antes ou depois: ela fica com a voz vizinha.
  for (let i = 0; i < words.length; i++) {
    const before = words[i - 1]?.speaker
    const after = words[i + 1]?.speaker
    const alone = words[i].speaker !== before && words[i].speaker !== after
    if (alone && (before ?? after)) words[i].speaker = (before ?? after)!
  }

  const segments: TranscriptSegment[] = []
  for (const word of words) {
    const last = segments.at(-1)
    if (last && last.speaker === word.speaker) {
      last.text += word.text
    } else {
      if (last) last.end = word.start
      segments.push({
        track,
        speaker: word.speaker,
        start: word.start,
        end: block.end,
        text: word.text
      })
    }
  }

  return segments
    .map((segment) => ({ ...segment, text: removeFillers(segment.text) }))
    .filter((segment) => segment.text.length > 0)
}

/** Falas da mesma pessoa separadas por até esta pausa ficam no mesmo parágrafo. */
const PARAGRAPH_GAP = 3
/** Um parágrafo não passa desta duração, para o horário de cada um continuar útil. */
const PARAGRAPH_MAX = 90

/**
 * Agrupa em parágrafos as falas seguidas da mesma pessoa. Espera as falas já em ordem de
 * início, com as duas trilhas intercaladas.
 */
export function toParagraphs(segments: TranscriptSegment[]): TranscriptSegment[] {
  const paragraphs: TranscriptSegment[] = []
  for (const segment of segments) {
    const last = paragraphs.at(-1)
    if (
      last &&
      last.speaker === segment.speaker &&
      segment.start - last.end <= PARAGRAPH_GAP &&
      segment.end - last.start <= PARAGRAPH_MAX
    ) {
      last.text = `${last.text} ${segment.text}`
      last.end = Math.max(last.end, segment.end)
    } else {
      paragraphs.push({ ...segment })
    }
  }
  return paragraphs
}
