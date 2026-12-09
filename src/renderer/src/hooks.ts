import { useCallback, useEffect, useState } from 'react'
import {
  IDLE_RECORDER_STATE,
  type MeetingSummary,
  type ModelStatus,
  type RecorderState,
  type TeamState,
  type TranscriptionFailure,
  type TranscriptionJobStatus
} from '../../shared/types'
import { errorMessage } from './errors'

/** Acompanha o gravador, que vive na janela do botão flutuante. */
export function useRecorderState(): RecorderState {
  const [state, setState] = useState<RecorderState>(IDLE_RECORDER_STATE)
  useEffect(() => {
    window.api.getRecorderState().then(setState)
    return window.api.onRecorderState(setState)
  }, [])
  return state
}

export interface Library {
  meetings: MeetingSummary[] | null
  model: ModelStatus | null
  team: TeamState | null
  /** Fila de transcrição, por id de reunião. */
  jobs: Map<string, TranscriptionJobStatus>
  failures: TranscriptionFailure[]
  error: string | null
  /** Muda a cada atualização; serve para recarregar o que depende da biblioteca. */
  version: number
  refresh: () => void
  dismissFailure: (id: string) => void
}

/**
 * Reuniões, modelos, equipe e fila de transcrição. Tudo é recarregado quando o processo
 * principal avisa que algo mudou (gravação nova, transcrição pronta, voz nomeada).
 */
export function useLibrary(): Library {
  const [meetings, setMeetings] = useState<MeetingSummary[] | null>(null)
  const [model, setModel] = useState<ModelStatus | null>(null)
  const [team, setTeam] = useState<TeamState | null>(null)
  const [queue, setQueue] = useState<TranscriptionJobStatus[]>([])
  const [failures, setFailures] = useState<TranscriptionFailure[]>([])
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  const refresh = useCallback((): void => {
    Promise.all([
      window.api.listMeetings(),
      window.api.getModelStatus(),
      window.api.getTeam()
    ]).then(
      ([meetingList, modelStatus, teamState]) => {
        setMeetings(meetingList)
        setModel(modelStatus)
        setTeam(teamState)
        setError(null)
        setVersion((v) => v + 1)
      },
      (e: unknown) => setError(errorMessage(e))
    )
  }, [])

  useEffect(() => {
    refresh()
    window.api.getTranscriptionQueue().then(setQueue)
    const offs = [
      window.api.onLibraryChanged(refresh),
      window.api.onTranscriptionQueue(setQueue),
      window.api.onTranscriptionFailed((failure) =>
        setFailures((current) => [...current.filter((f) => f.id !== failure.id), failure])
      )
    ]
    return () => offs.forEach((off) => off())
  }, [refresh])

  const dismissFailure = useCallback(
    (id: string): void => setFailures((current) => current.filter((f) => f.id !== id)),
    []
  )

  return {
    meetings,
    model,
    team,
    jobs: new Map(queue.map((job) => [job.id, job])),
    failures,
    error,
    version,
    refresh,
    dismissFailure
  }
}

/** Se o botão flutuante está na tela. */
export function useWidgetVisible(): boolean | null {
  const [visible, setVisible] = useState<boolean | null>(null)
  useEffect(() => {
    window.api.getWidgetVisible().then(setVisible)
    return window.api.onWidgetVisibility(setVisible)
  }, [])
  return visible
}

/** Verdadeiro enquanto a janela tiver pelo menos `minWidth` de largura. */
export function useWideScreen(minWidth: number): boolean {
  const query = `(min-width: ${minWidth}px)`
  const [wide, setWide] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = (): void => setWide(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])
  return wide
}
