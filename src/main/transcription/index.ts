import { utilityProcess } from 'electron'
import { availableParallelism } from 'os'
import type { MeetingFile, TranscriptSegment } from '../../shared/types'
import { writeMeeting } from '../meetings'
import { getModelPaths, getModelStatus, MODEL_NAME } from '../models'
import { getRecording } from '../recording'
import type { TranscriptionJob, WorkerMessage } from './protocol'
import workerPath from './worker?modulePath'

const running = new Set<string>()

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
export async function transcribeRecording(
  id: string,
  onProgress: (fraction: number) => void
): Promise<MeetingFile> {
  if (running.has(id)) throw new Error('Esta gravação já está sendo transcrita.')

  const status = await getModelStatus()
  if (!status.installed) throw new Error('O modelo de fala ainda não foi baixado.')

  const recording = await getRecording(id)
  running.add(id)
  try {
    const segments = await runWorker(
      {
        tracks: recording.files,
        model: getModelPaths(),
        // Metade dos núcleos, no máximo 4: mais que isso rende pouco e deixa o computador lento.
        numThreads: Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2)))
      },
      onProgress
    )
    return await writeMeeting({
      id,
      durationSeconds: recording.durationSeconds,
      engine: `sherpa-onnx / ${MODEL_NAME}`,
      segments
    })
  } finally {
    running.delete(id)
  }
}
