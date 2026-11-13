import { open, type FileHandle } from 'fs/promises'

export const WAV_HEADER_BYTES = 44
const HEADER_BYTES = WAV_HEADER_BYTES
const BYTES_PER_SAMPLE = 2
const UNKNOWN_SIZE = 0xffffffff

function buildHeader(sampleRate: number, dataBytes: number | null): Buffer {
  const header = Buffer.alloc(HEADER_BYTES)
  header.write('RIFF', 0, 'ascii')
  header.writeUInt32LE(dataBytes === null ? UNKNOWN_SIZE : 36 + dataBytes, 4)
  header.write('WAVE', 8, 'ascii')
  header.write('fmt ', 12, 'ascii')
  header.writeUInt32LE(16, 16) // tamanho do bloco fmt
  header.writeUInt16LE(1, 20) // PCM
  header.writeUInt16LE(1, 22) // mono
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(sampleRate * BYTES_PER_SAMPLE, 28)
  header.writeUInt16LE(BYTES_PER_SAMPLE, 32)
  header.writeUInt16LE(16, 34) // bits por amostra
  header.write('data', 36, 'ascii')
  header.writeUInt32LE(dataBytes === null ? UNKNOWN_SIZE : dataBytes, 40)
  return header
}

/**
 * Grava PCM de 16 bits mono direto no disco, bloco a bloco, sem acumular a reunião na memória.
 * O cabeçalho começa com tamanho "desconhecido", que os leitores de áudio aceitam, para que o
 * arquivo continue aproveitável se o app fechar no meio da gravação.
 */
export class WavWriter {
  private dataBytes = 0
  private queue: Promise<void> = Promise.resolve()
  private failure: unknown = null

  private constructor(
    private readonly handle: FileHandle,
    private readonly sampleRate: number
  ) {}

  static async create(path: string, sampleRate: number): Promise<WavWriter> {
    const handle = await open(path, 'w')
    await handle.write(buildHeader(sampleRate, null))
    return new WavWriter(handle, sampleRate)
  }

  /** Enfileira um bloco; as escritas acontecem na ordem em que chegam. */
  append(pcm: Buffer): void {
    const position = HEADER_BYTES + this.dataBytes
    this.dataBytes += pcm.length
    this.queue = this.queue
      .then(async () => {
        await this.handle.write(pcm, 0, pcm.length, position)
      })
      .catch((error) => {
        this.failure ??= error
      })
  }

  get durationSeconds(): number {
    return this.dataBytes / BYTES_PER_SAMPLE / this.sampleRate
  }

  /** Espera as escritas pendentes, corrige o cabeçalho com o tamanho real e fecha o arquivo. */
  async close(): Promise<void> {
    await this.queue
    try {
      await this.handle.write(buildHeader(this.sampleRate, this.dataBytes), 0, HEADER_BYTES, 0)
    } finally {
      await this.handle.close()
    }
    if (this.failure) throw this.failure
  }
}
