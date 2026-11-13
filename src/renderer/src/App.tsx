import { useCallback, useEffect, useState } from 'react'
import {
  IDLE_RECORDER_STATE,
  type DownloadProgress,
  type MeetingFile,
  type ModelStatus,
  type RecorderCommand,
  type RecorderState,
  type RecordingSummary,
  type TrackName
} from '../../shared/types'
import { errorMessage } from './errors'
import { formatDuration, formatMegabytes } from './format'

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' })

const TRACK_LABELS: Record<TrackName, string> = {
  microfone: 'Microfone (você)',
  sistema: 'Som do computador (os outros)'
}

/** O id de uma gravação é a data e a hora em que ela começou (2026-11-12_15-30-05). */
function recordingDate(id: string): Date {
  const [date, time] = id.split('_')
  return new Date(`${date}T${time.replaceAll('-', ':')}`)
}

/** Converte o nível RMS (0 a 1) em largura de barra, usando a faixa de -60 dB a 0 dB. */
function levelToPercent(level: number): number {
  if (level <= 0) return 0
  const decibels = 20 * Math.log10(level)
  return Math.max(0, Math.min(100, ((decibels + 60) / 60) * 100))
}

/** Acompanha o gravador, que vive na janela do botão flutuante. */
function useRecorderState(): RecorderState {
  const [state, setState] = useState<RecorderState>(IDLE_RECORDER_STATE)
  useEffect(() => {
    window.api.getRecorderState().then(setState)
    return window.api.onRecorderState(setState)
  }, [])
  return state
}

function ProgressBar({ fraction, label }: { fraction: number; label: string }): React.JSX.Element {
  const percent = Math.round(Math.max(0, Math.min(1, fraction)) * 100)
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div className="progress-fill" style={{ width: `${percent}%` }} />
    </div>
  )
}

function RecordingCard(): React.JSX.Element {
  const { status, elapsedSeconds, levels, error, lastResult } = useRecorderState()
  const [commandError, setCommandError] = useState<string | null>(null)

  const send = (command: RecorderCommand) => (): void => {
    setCommandError(null)
    window.api.sendRecorderCommand(command).catch((e) => setCommandError(errorMessage(e)))
  }

  const active = status === 'gravando' || status === 'pausado'
  const shownError = commandError ?? error

  return (
    <section className="card">
      <div className="card-title">
        <h2>Gravação</h2>
        {active && (
          <span className={`recording-badge recording-badge-${status}`} role="status">
            <span className="recording-dot" aria-hidden="true" />
            {status === 'pausado' ? 'Pausado em' : 'Gravando'} {formatDuration(elapsedSeconds)}
          </span>
        )}
      </div>

      <p className="muted">
        Avise os participantes antes de gravar. Use fones de ouvido para a sua voz não vazar para a
        trilha dos outros. O botão flutuante faz o mesmo que os botões abaixo, de qualquer lugar.
      </p>

      {status === 'gravando' && (
        <div className="levels">
          {(Object.keys(TRACK_LABELS) as TrackName[]).map((track) => (
            <div className="level" key={track}>
              <span>{TRACK_LABELS[track]}</span>
              <div className="level-bar" aria-hidden="true">
                <div
                  className="level-fill"
                  style={{ width: `${levelToPercent(levels[track])}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="actions">
        {active || status === 'finalizando' ? (
          <>
            {status === 'pausado' ? (
              <button onClick={send('retomar')}>Retomar</button>
            ) : (
              <button onClick={send('pausar')} disabled={status !== 'gravando'}>
                Pausar
              </button>
            )}
            <button className="danger" onClick={send('parar')} disabled={status === 'finalizando'}>
              {status === 'finalizando' ? 'Salvando…' : 'Parar gravação'}
            </button>
          </>
        ) : (
          <button className="primary" onClick={send('iniciar')} disabled={status === 'iniciando'}>
            {status === 'iniciando' ? 'Iniciando…' : 'Iniciar gravação'}
          </button>
        )}
      </div>

      {shownError && <p className="error">Não foi possível gravar: {shownError}</p>}

      {lastResult && status === 'parado' && (
        <p className="result">
          Gravação de {formatDuration(lastResult.durationSeconds)} salva em duas trilhas.{' '}
          <button className="link" onClick={() => window.api.openRecordingDir(lastResult.id)}>
            Abrir pasta
          </button>
        </p>
      )}
    </section>
  )
}

function ModelNotice({ model }: { model: ModelStatus }): React.JSX.Element {
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => window.api.onModelDownloadProgress(setProgress), [])

  const download = async (): Promise<void> => {
    setError(null)
    setProgress({ receivedBytes: 0, totalBytes: model.downloadBytes })
    try {
      await window.api.downloadModel()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setProgress(null)
    }
  }

  return (
    <div className="notice">
      <p>
        Para transcrever, o app precisa baixar uma vez o modelo de fala (
        {formatMegabytes(model.downloadBytes)}). Depois disso a transcrição roda inteira neste
        computador, sem internet.
      </p>
      {progress ? (
        <>
          <ProgressBar
            fraction={progress.receivedBytes / progress.totalBytes}
            label="Download do modelo de fala"
          />
          <p className="muted small">
            {formatMegabytes(progress.receivedBytes)} de {formatMegabytes(progress.totalBytes)}
          </p>
        </>
      ) : (
        <button className="primary" onClick={download}>
          Baixar modelo de fala
        </button>
      )}
      {error && <p className="error">Não foi possível baixar o modelo: {error}</p>}
    </div>
  )
}

function RecordingsCard({
  recordings,
  model
}: {
  recordings: RecordingSummary[]
  model: ModelStatus | null
}): React.JSX.Element {
  /** Progresso (0 a 1) de cada gravação que está sendo transcrita agora. */
  const [running, setRunning] = useState<Record<string, number>>({})
  const [error, setError] = useState<string | null>(null)

  useEffect(
    () =>
      window.api.onTranscriptionProgress(({ id, fraction }) =>
        setRunning((current) => (id in current ? { ...current, [id]: fraction } : current))
      ),
    []
  )

  const transcribe = async (id: string): Promise<void> => {
    setError(null)
    setRunning((current) => ({ ...current, [id]: 0 }))
    try {
      await window.api.transcribeRecording(id)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setRunning((current) => {
        const rest = { ...current }
        delete rest[id]
        return rest
      })
    }
  }

  return (
    <section className="card">
      <div className="card-title">
        <h2>Gravações</h2>
      </div>

      {model && !model.installed && <ModelNotice model={model} />}

      {error && <p className="error">Não foi possível transcrever: {error}</p>}

      {recordings.length === 0 ? (
        <p className="muted">Nenhuma gravação ainda.</p>
      ) : (
        <ul className="rows">
          {recordings.map((recording) => {
            const fraction = running[recording.id]
            const isRunning = fraction !== undefined
            return (
              <li key={recording.id}>
                <div className="row-main">
                  <span>{dateFormat.format(recordingDate(recording.id))}</span>
                  <span className="muted small">{formatDuration(recording.durationSeconds)}</span>
                </div>
                {isRunning ? (
                  <div className="row-progress">
                    <ProgressBar fraction={fraction} label="Transcrição" />
                    <span className="muted small">{Math.round(fraction * 100)}%</span>
                  </div>
                ) : (
                  <div className="actions">
                    {recording.transcribed && <span className="tag">Transcrita</span>}
                    <button
                      onClick={() => transcribe(recording.id)}
                      disabled={!model?.installed}
                      title={model?.installed ? undefined : 'Baixe o modelo de fala primeiro'}
                    >
                      {recording.transcribed ? 'Transcrever de novo' : 'Transcrever'}
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function MeetingsCard({
  meetings,
  dataDir,
  error,
  onRefresh
}: {
  meetings: MeetingFile[]
  dataDir: string
  error: string | null
  onRefresh: () => void
}): React.JSX.Element {
  return (
    <section className="card">
      <div className="card-title">
        <h2>Reuniões</h2>
        <div className="actions">
          <button onClick={onRefresh}>Atualizar</button>
          <button onClick={() => window.api.openDataDir()}>Abrir pasta</button>
        </div>
      </div>

      {error && <p className="error">Não foi possível ler a pasta de reuniões: {error}</p>}

      {!error && meetings.length === 0 && (
        <p className="muted">Nenhuma reunião transcrita ainda.</p>
      )}

      {meetings.length > 0 && (
        <ul className="rows">
          {meetings.map((meeting) => (
            <li key={meeting.path}>
              <div className="row-main">
                <span>{meeting.fileName}</span>
                <time className="muted small" dateTime={meeting.modifiedAt}>
                  {dateFormat.format(new Date(meeting.modifiedAt))}
                </time>
              </div>
              <button onClick={() => window.api.openMeeting(meeting.fileName)}>Abrir</button>
            </li>
          ))}
        </ul>
      )}

      {dataDir && <p className="path">{dataDir}</p>}
    </section>
  )
}

function App(): React.JSX.Element {
  const [dataDir, setDataDir] = useState('')
  const [recordings, setRecordings] = useState<RecordingSummary[]>([])
  const [meetings, setMeetings] = useState<MeetingFile[]>([])
  const [model, setModel] = useState<ModelStatus | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(
    () =>
      Promise.all([
        window.api.listRecordings(),
        window.api.listMeetings(),
        window.api.getModelStatus()
      ]).then(
        ([recordingList, meetingList, modelStatus]) => {
          setRecordings(recordingList)
          setMeetings(meetingList)
          setModel(modelStatus)
          setError(null)
        },
        (e: unknown) => setError(errorMessage(e))
      ),
    []
  )

  useEffect(() => {
    window.api.getDataDir().then(setDataDir)
    refresh()
    // O processo principal avisa quando uma gravação termina ou uma transcrição fica pronta.
    return window.api.onLibraryChanged(refresh)
  }, [refresh])

  return (
    <main className="app">
      <header className="header">
        <h1>Dito e Feito</h1>
        <p>O que foi dito na reunião vira registro e tarefa.</p>
      </header>
      <RecordingCard />
      <RecordingsCard recordings={recordings} model={model} />
      <MeetingsCard meetings={meetings} dataDir={dataDir} error={error} onRefresh={refresh} />
    </main>
  )
}

export default App
