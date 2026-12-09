import type { TrackName, TranscriptSegment } from '../../shared/types'
import type { ModelPaths } from '../models'
import type { TeamVoice } from '../voiceprints'
import type { FoundSpeaker, VoiceModelPaths } from './speakers'

/** Mensagem que o processo principal envia ao processo de transcrição. */
export interface TranscriptionJob {
  tracks: Record<TrackName, string>
  model: ModelPaths
  /** Modelos de voz; nulo quando não foram baixados, e então as vozes não são separadas. */
  voices: VoiceModelPaths | null
  /** Vozes guardadas da equipe, para reconhecer quem fala. */
  team: TeamVoice[]
  numThreads: number
}

/** Mensagens que o processo de transcrição devolve. */
export type WorkerMessage =
  | { type: 'progress'; fraction: number }
  | { type: 'done'; segments: TranscriptSegment[]; speakers: FoundSpeaker[] }
  | { type: 'error'; message: string }
