import type { TrackName, TranscriptSegment } from '../../shared/types'
import type { ModelPaths } from '../models'

/** Mensagem que o processo principal envia ao processo de transcrição. */
export interface TranscriptionJob {
  tracks: Record<TrackName, string>
  model: ModelPaths
  numThreads: number
}

/** Mensagens que o processo de transcrição devolve. */
export type WorkerMessage =
  | { type: 'progress'; fraction: number }
  | { type: 'done'; segments: TranscriptSegment[] }
  | { type: 'error'; message: string }
