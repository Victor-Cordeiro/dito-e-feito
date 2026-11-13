import { app, net } from 'electron'
import { createWriteStream } from 'fs'
import { mkdir, rename, rm, stat } from 'fs/promises'
import { dirname, join } from 'path'
import { Readable } from 'stream'
import { pipeline } from 'stream/promises'
import type { DownloadProgress, ModelStatus } from '../shared/types'

interface ModelFile {
  /** Caminho relativo à pasta de modelos. */
  path: string
  url: string
  bytes: number
}

const PARAKEET_DIR = 'parakeet-tdt-0.6b-v3-int8'
const PARAKEET_URL =
  'https://huggingface.co/csukuangfj/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/resolve/main'

/**
 * Parakeet TDT 0.6b v3 (NVIDIA), convertido para ONNX pelo projeto sherpa-onnx: reconhece
 * português, inglês e outros 23 idiomas europeus e roda rápido só com CPU.
 * O Silero VAD separa os trechos com fala antes da transcrição.
 */
const MODEL_FILES: ModelFile[] = [
  { path: `${PARAKEET_DIR}/tokens.txt`, url: `${PARAKEET_URL}/tokens.txt`, bytes: 93_939 },
  {
    path: `${PARAKEET_DIR}/decoder.int8.onnx`,
    url: `${PARAKEET_URL}/decoder.int8.onnx`,
    bytes: 11_845_274
  },
  {
    path: `${PARAKEET_DIR}/joiner.int8.onnx`,
    url: `${PARAKEET_URL}/joiner.int8.onnx`,
    bytes: 6_355_277
  },
  {
    path: `${PARAKEET_DIR}/encoder.int8.onnx`,
    url: `${PARAKEET_URL}/encoder.int8.onnx`,
    bytes: 652_282_294
  },
  {
    path: 'silero_vad.onnx',
    url: 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/silero_vad.onnx',
    bytes: 643_854
  }
]

export const MODEL_NAME = 'parakeet-tdt-0.6b-v3-int8'

const TOTAL_BYTES = MODEL_FILES.reduce((sum, file) => sum + file.bytes, 0)

function getModelsDir(): string {
  return join(app.getPath('userData'), 'modelos')
}

export interface ModelPaths {
  encoder: string
  decoder: string
  joiner: string
  tokens: string
  vad: string
}

export function getModelPaths(): ModelPaths {
  const dir = getModelsDir()
  return {
    encoder: join(dir, PARAKEET_DIR, 'encoder.int8.onnx'),
    decoder: join(dir, PARAKEET_DIR, 'decoder.int8.onnx'),
    joiner: join(dir, PARAKEET_DIR, 'joiner.int8.onnx'),
    tokens: join(dir, PARAKEET_DIR, 'tokens.txt'),
    vad: join(dir, 'silero_vad.onnx')
  }
}

async function exists(path: string): Promise<boolean> {
  return stat(path).then(
    (info) => info.isFile(),
    () => false
  )
}

async function missingFiles(): Promise<ModelFile[]> {
  const dir = getModelsDir()
  const present = await Promise.all(MODEL_FILES.map((file) => exists(join(dir, file.path))))
  return MODEL_FILES.filter((_, index) => !present[index])
}

export async function getModelStatus(): Promise<ModelStatus> {
  const missing = await missingFiles()
  return { name: MODEL_NAME, installed: missing.length === 0, downloadBytes: TOTAL_BYTES }
}

let downloading: Promise<void> | null = null

/** Baixa os arquivos que faltam. Chamadas simultâneas compartilham o mesmo download. */
export function downloadModel(onProgress: (progress: DownloadProgress) => void): Promise<void> {
  downloading ??= download(onProgress).finally(() => {
    downloading = null
  })
  return downloading
}

async function download(onProgress: (progress: DownloadProgress) => void): Promise<void> {
  const dir = getModelsDir()
  const missing = await missingFiles()
  const missingBytes = missing.reduce((sum, file) => sum + file.bytes, 0)
  let receivedBytes = TOTAL_BYTES - missingBytes
  let lastReport = 0

  const report = (force = false): void => {
    const now = Date.now()
    if (!force && now - lastReport < 250) return
    lastReport = now
    onProgress({ receivedBytes: Math.min(receivedBytes, TOTAL_BYTES), totalBytes: TOTAL_BYTES })
  }

  for (const file of missing) {
    const target = join(dir, file.path)
    // Baixa para um arquivo temporário e só renomeia ao terminar: um download interrompido
    // nunca é confundido com um modelo instalado.
    const partial = `${target}.part`
    await mkdir(dirname(target), { recursive: true })

    const response = await net.fetch(file.url)
    if (!response.ok || !response.body) {
      throw new Error(`Falha ao baixar ${file.path}: HTTP ${response.status}`)
    }

    const source = Readable.fromWeb(response.body as import('stream/web').ReadableStream)
    source.on('data', (chunk: Buffer) => {
      receivedBytes += chunk.length
      report()
    })

    try {
      await pipeline(source, createWriteStream(partial))
    } catch (error) {
      await rm(partial, { force: true })
      throw error
    }
    await rename(partial, target)
  }

  report(true)
}
