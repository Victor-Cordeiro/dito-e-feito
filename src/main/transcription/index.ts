import { utilityProcess } from 'electron'
import { availableParallelism } from 'os'
import type {
  TranscriptionFailure,
  TranscriptionJobStatus,
  TranscriptSegment
} from '../../shared/types'
import { writeMeeting } from '../meetings'
import { getModelPaths, getModelStatus, MODEL_NAME } from '../models'
import { getRecording } from '../recording'
import type { TranscriptionJob, WorkerMessage } from './protocol'
import workerPath from './worker?modulePath'

export interface TranscriptionHooks {
  onQueueChanged: (queue: TranscriptionJobStatus[]) => void
  onFinished: (id: string) => void
  onFailed: (failure: TranscriptionFailure) => void
}

let hooks: TranscriptionHooks | null = null

/**
 * Fila de transcrição. Uma gravação por vez: transcrever ocupa a CPU, e duas ao mesmo tempo
 * deixariam o computador lento sem terminar antes.
 */
const queue: TranscriptionJobStatus[] = []
let processing = false

export function initTranscription(transcriptionHooks: TranscriptionHooks): void {
  hooks = transcriptionHooks
}

export function getTranscriptionQueue(): TranscriptionJobStatus[] {
  return queue.map((job) => ({ ...job }))
}

function notifyQueue(): void {
  hooks?.onQueueChanged(getTranscriptionQueue())
}

function runWorker(
  job: TranscriptionJob,
  onProgress: (fraction: number) => void
): Promise<TranscriptSegment[]> {
  return new Promise((resolve, reject) => {
    const child = utilityProcess.fork(workerPath, [], { serviceName: 'Dito e Feito: transcrição' })
    let settled = false

    const finish = (action: () => void): void => {
      if (settled) return
      settled = true
      action()
      child.kill()
    }

    child.on('message', (message: WorkerMessage) => {
      if (message.type === 'progress') onProgress(message.fraction)
      else if (message.type === 'done') finish(() => resolve(message.segments))
      else finish(() => reject(new Error(message.message)))
    })
    child.on('exit', (code) => {
      finish(() => reject(new Error(`O processo de transcrição encerrou com o código ${code}.`)))
    })

    child.postMessage(job)
  })
}

/** Transcreve as duas trilhas de uma gravação e salva a reunião em Markdown. */
async function transcribe(id: string, onProgress: (fraction: number) => void): Promise<void> {
  const recording = await getRecording(id)
  const segments = await runWorker(
    {
      tracks: recording.files,
      model: getModelPaths(),
      // Metade dos núcleos, no máximo 4: mais que isso rende pouco e deixa o computador lento.
      numThreads: Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2)))
    },
    onProgress
  )
  await writeMeeting({
    id,
    durationSeconds: recording.durationSeconds,
    engine: `sherpa-onnx / ${MODEL_NAME}`,
    segments
  })
}

async function processQueue(): Promise<void> {
  if (processing) return
  processing = true
  try {
    while (queue.length > 0) {
      const job = queue[0]
      job.state = 'transcrevendo'
      job.fraction = 0
      notifyQueue()

      try {
        await transcribe(job.id, (fraction) => {
          job.fraction = fraction
          notifyQueue()
        })
        hooks?.onFinished(job.id)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        hooks?.onFailed({ id: job.id, message })
      }

      queue.shift()
      notifyQueue()
    }
  } finally {
    processing = false
  }
}

/** Põe gravações na fila. As que já estão na fila são ignoradas. */
export async function queueTranscriptions(ids: string[]): Promise<void> {
  const status = await getModelStatus()
  if (!status.installed) throw new Error('O modelo de fala ainda não foi baixado.')

  // Confere todas antes de enfileirar qualquer uma: um id inválido não deixa a fila pela metade.
  await Promise.all(ids.map((id) => getRecording(id)))

  for (const id of ids) {
    if (!queue.some((job) => job.id === id)) queue.push({ id, state: 'na-fila', fraction: 0 })
  }
  notifyQueue()
  void processQueue()
}
