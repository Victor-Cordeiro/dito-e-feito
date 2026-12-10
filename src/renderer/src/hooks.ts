import { useCallback, useEffect, useState } from 'react'
import {
  IDLE_RECORDER_STATE,
  type DownloadProgress,
  type MeetingMatch,
  type MeetingSummary,
  type ModelStatus,
  type RecorderState,
  type TeamState,
  type TranscriptionFailure,
  type TranscriptionJobStatus
} from '../../shared/types'
import type { ConfirmOptions } from './components'
import { errorMessage } from './errors'
import { formatDay, untitledName } from './format'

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

const SEARCH_DELAY_MS = 250

/**
 * Procura o assunto dentro do que foi dito, esperando a pessoa parar de digitar. Nulo enquanto
 * não há busca (menos de 2 letras).
 */
export function useMeetingSearch(query: string): Map<string, MeetingMatch> | null {
  const [result, setResult] = useState<{ query: string; matches: Map<string, MeetingMatch> }>()
  const term = query.trim()

  useEffect(() => {
    if (term.length < 2) return
    let current = true
    const timer = setTimeout(() => {
      window.api.searchMeetings(term).then(
        (matches) =>
          current && setResult({ query: term, matches: new Map(matches.map((m) => [m.id, m])) }),
        () => current && setResult({ query: term, matches: new Map() })
      )
    }, SEARCH_DELAY_MS)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [term])

  if (term.length < 2) return null
  // Enquanto a busca nova não volta, mostra a anterior (evita a lista piscar a cada letra).
  return result?.matches ?? new Map()
}

export interface MeetingActions {
  naming: boolean
  error: string | null
  clearError: () => void
  rename: (title: string) => Promise<boolean>
  generateName: () => void
  remove: () => void
}

/** Renomear, gerar o nome com o Claude e apagar: usado na lista e na reunião aberta. */
export function useMeetingActions(
  meeting: { id: string; title: string | null },
  confirm: (options: ConfirmOptions) => Promise<boolean>,
  onDeleted?: () => void
): MeetingActions {
  const [naming, setNaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const rename = (title: string): Promise<boolean> => {
    setError(null)
    return window.api.renameMeeting(meeting.id, title).then(
      () => true,
      (e: unknown) => {
        setError(errorMessage(e))
        return false
      }
    )
  }

  const generateName = (): void => {
    setNaming(true)
    setError(null)
    window.api.generateMeetingTitle(meeting.id).then(
      () => setNaming(false),
      (e: unknown) => {
        setNaming(false)
        setError(errorMessage(e))
      }
    )
  }

  const remove = (): void => {
    const name = meeting.title ? `“${meeting.title}”` : untitledName(meeting.id).toLowerCase()
    void confirm({
      title: 'Apagar esta reunião?',
      message: `${name.charAt(0).toUpperCase()}${name.slice(1)}, de ${formatDay(meeting.id).toLowerCase()}. O áudio e a transcrição vão para a Lixeira do Windows, de onde dá para recuperar.`,
      confirmLabel: 'Apagar',
      danger: true
    }).then((yes) => {
      if (!yes) return
      setError(null)
      window.api
        .deleteMeeting(meeting.id)
        .then(onDeleted, (e: unknown) => setError(errorMessage(e)))
    })
  }

  return { naming, error, clearError: () => setError(null), rename, generateName, remove }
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

/** Download dos modelos, com o progresso que o processo principal manda. */
export function useModelDownload(totalBytes: number): {
  progress: DownloadProgress | null
  error: string | null
  download: () => void
} {
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => window.api.onModelDownloadProgress(setProgress), [])

  const download = (): void => {
    setError(null)
    setProgress({ receivedBytes: 0, totalBytes })
    window.api.downloadModel().then(
      () => setProgress(null),
      (e: unknown) => {
        setProgress(null)
        setError(errorMessage(e))
      }
    )
  }
  return { progress, error, download }
}
