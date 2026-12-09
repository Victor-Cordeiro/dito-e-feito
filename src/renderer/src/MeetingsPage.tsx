import { useEffect, useMemo, useState } from 'react'
import type {
  DownloadProgress,
  MeetingDetail,
  MeetingSpeaker,
  MeetingSummary,
  ModelStatus,
  TranscriptionJobStatus
} from '../../shared/types'
import { MoreMenu, ProgressBar } from './components'
import { errorMessage } from './errors'
import {
  formatDuration,
  formatMeetingLong,
  formatMeetingShort,
  formatMegabytes,
  formatSpoken,
  speakerColor
} from './format'
import type { Library } from './hooks'
import { Icon } from './icons'
import { VoiceNamer } from './VoiceNamer'

const SEARCH_FROM = 8

function ModelNotice({ model }: { model: ModelStatus }): React.JSX.Element {
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => window.api.onModelDownloadProgress(setProgress), [])

  const download = (): void => {
    setError(null)
    setProgress({ receivedBytes: 0, totalBytes: model.downloadBytes })
    window.api.downloadModel().then(
      () => setProgress(null),
      (e: unknown) => {
        setProgress(null)
        setError(errorMessage(e))
      }
    )
  }

  const what = model.installed
    ? 'Faltam os modelos de voz, que separam quem fala'
    : 'Falta o modelo de fala para transcrever'

  return (
    <div className="alert" role="status">
      <div className="alert-row">
        <strong>
          {what} ({formatMegabytes(model.downloadBytes)})
        </strong>
        {!progress && (
          <button className="accent" onClick={download}>
            Baixar
          </button>
        )}
      </div>
      {progress && (
        <div className="row-progress wide">
          <ProgressBar
            fraction={progress.receivedBytes / Math.max(1, progress.totalBytes)}
            label="Download dos modelos"
          />
          <span className="muted small">
            {formatMegabytes(progress.receivedBytes)} de {formatMegabytes(progress.totalBytes)}
          </span>
        </div>
      )}
      {error && <p className="error">Não foi possível baixar: {error}</p>}
    </div>
  )
}

function StatusBadge({
  meeting,
  job
}: {
  meeting: MeetingSummary
  job: TranscriptionJobStatus | undefined
}): React.JSX.Element | null {
  if (job?.state === 'transcrevendo') {
    return <span className="badge busy">{Math.round(job.fraction * 100)}%</span>
  }
  if (job) return <span className="badge">Na fila</span>
  if (!meeting.fileName && meeting.hasRecording) return <span className="badge">Sem texto</span>
  if (meeting.unknownVoices > 0) {
    return <span className="badge attention">{meeting.unknownVoices} sem nome</span>
  }
  return null
}

function MeetingList({
  library,
  selectedId,
  onSelect
}: {
  library: Library
  selectedId: string | null
  onSelect: (id: string) => void
}): React.JSX.Element {
  const [query, setQuery] = useState('')
  const meetings = useMemo(() => library.meetings ?? [], [library.meetings])
  const pending = meetings.filter((m) => m.hasRecording && !m.fileName && !library.jobs.has(m.id))

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return meetings
    return meetings.filter((m) =>
      `${m.title ?? ''} ${formatMeetingShort(m.id)} ${m.participants.join(' ')}`
        .toLowerCase()
        .includes(q)
    )
  }, [meetings, query])

  if (!library.meetings) {
    return (
      <div className="list-pane">
        <p className="muted list-note">Carregando…</p>
      </div>
    )
  }

  if (meetings.length === 0) {
    return (
      <div className="empty">
        <p>
          <strong>Nenhuma reunião ainda.</strong>
        </p>
        <p className="muted">
          Quando a chamada começar, clique em Gravar aqui ou no botão flutuante.
        </p>
      </div>
    )
  }

  return (
    <div className="list-pane">
      {(meetings.length > SEARCH_FROM || pending.length > 1) && (
        <div className="list-tools">
          {meetings.length > SEARCH_FROM && (
            <label className="search">
              <Icon name="search" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por nome, dia ou pessoa"
                aria-label="Buscar reunião"
              />
            </label>
          )}
          {pending.length > 1 && library.model?.installed && (
            <button onClick={() => void window.api.queueTranscriptions(pending.map((m) => m.id))}>
              Transcrever {pending.length} sem texto
            </button>
          )}
        </div>
      )}

      <ul className="meeting-list">
        {shown.map((meeting) => (
          <li key={meeting.id}>
            <button
              className={meeting.id === selectedId ? 'meeting-item selected' : 'meeting-item'}
              onClick={() => onSelect(meeting.id)}
              aria-current={meeting.id === selectedId}
            >
              <span className="meeting-item-main">
                <span className="meeting-item-title">
                  {meeting.title ?? formatMeetingShort(meeting.id)}
                </span>
                <span className="meeting-item-meta">
                  {[
                    meeting.title ? formatMeetingShort(meeting.id) : null,
                    meeting.durationSeconds !== null
                      ? formatDuration(meeting.durationSeconds)
                      : null,
                    meeting.participants.length > 0 ? meeting.participants.join(', ') : null
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
              <StatusBadge meeting={meeting} job={library.jobs.get(meeting.id)} />
            </button>
          </li>
        ))}
        {shown.length === 0 && <li className="muted list-note">Nada encontrado para “{query}”.</li>}
      </ul>
    </div>
  )
}

function SpeakerRow({
  meetingId,
  speaker,
  library
}: {
  meetingId: string
  speaker: MeetingSpeaker
  library: Library
}): React.JSX.Element {
  const note =
    speaker.kind === 'eu'
      ? 'você'
      : speaker.kind === 'equipe'
        ? speaker.recognized
          ? 'reconhecido pela voz'
          : 'equipe'
        : speaker.kind === 'nomeado'
          ? 'voz não guardada'
          : null

  return (
    <li className={speaker.kind === 'desconhecido' ? 'speaker unknown' : 'speaker'}>
      <span className={`dot ${speakerColor(speaker.key)}`} aria-hidden="true" />
      <span className="speaker-name">{speaker.label}</span>
      <span className="muted small">
        {formatSpoken(speaker.seconds)}
        {note && ` · ${note}`}
      </span>
      {speaker.canSaveVoice && (
        <VoiceNamer meetingId={meetingId} speaker={speaker} members={library.team?.members ?? []} />
      )}
    </li>
  )
}

/** O nome da reunião no topo, com edição no lugar. */
function MeetingTitle({
  id,
  meeting,
  editing,
  onDone
}: {
  id: string
  meeting: MeetingDetail | null
  editing: boolean
  onDone: () => void
}): React.JSX.Element {
  const [value, setValue] = useState(meeting?.title ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const date = formatMeetingLong(id)
  const duration = meeting?.durationSeconds != null ? formatDuration(meeting.durationSeconds) : null

  if (editing) {
    return (
      <form
        className="meeting-title title-form"
        onSubmit={(event) => {
          event.preventDefault()
          setBusy(true)
          window.api.renameMeeting(id, value).then(
            () => {
              setBusy(false)
              onDone()
            },
            (e: unknown) => {
              setBusy(false)
              setError(errorMessage(e))
            }
          )
        }}
      >
        <div className="inline-form">
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Nome da reunião (vazio mostra só a data)"
            aria-label="Nome da reunião"
            maxLength={80}
            autoFocus
            onKeyDown={(event) => {
              if (event.key === 'Escape') onDone()
            }}
          />
          <button type="submit" className="accent" disabled={busy}>
            Salvar
          </button>
          <button type="button" onClick={onDone} disabled={busy}>
            Cancelar
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>
    )
  }

  return (
    <div className="meeting-title">
      <h2>{meeting?.title ?? date}</h2>
      <p className="muted small">
        {[meeting?.title ? date : null, duration].filter(Boolean).join(' · ')}
      </p>
    </div>
  )
}

function MeetingView({
  id,
  library,
  onBack,
  onDeleted
}: {
  id: string
  library: Library
  onBack: (() => void) | null
  onDeleted: () => void
}): React.JSX.Element {
  const [meeting, setMeeting] = useState<MeetingDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState(false)
  const [naming, setNaming] = useState(false)
  const job = library.jobs.get(id)
  const failure = library.failures.find((f) => f.id === id)

  useEffect(() => {
    let current = true
    window.api.getMeeting(id).then(
      (detail) => {
        if (!current) return
        setMeeting(detail)
        setError(null)
      },
      (e: unknown) => current && setError(errorMessage(e))
    )
    return () => {
      current = false
    }
  }, [id, library.version])

  const transcribe = (): void => {
    library.dismissFailure(id)
    window.api.queueTranscriptions([id]).catch((e) => setError(errorMessage(e)))
  }

  const labels = useMemo(
    () => new Map((meeting?.speakers ?? []).map((s) => [s.key, s.label])),
    [meeting]
  )
  // Vozes sem nome primeiro: é o que falta fazer nesta reunião.
  const speakers = useMemo(
    () =>
      [...(meeting?.speakers ?? [])].sort(
        (a, b) =>
          Number(b.kind === 'desconhecido' && b.canSaveVoice) -
            Number(a.kind === 'desconhecido' && a.canSaveVoice) || b.seconds - a.seconds
      ),
    [meeting]
  )

  const generateName = (): void => {
    setNaming(true)
    setError(null)
    window.api.generateMeetingTitle(id).then(
      () => setNaming(false),
      (e: unknown) => {
        setNaming(false)
        setError(errorMessage(e))
      }
    )
  }

  const remove = (): void => {
    const name = meeting?.title ? `"${meeting.title}"` : `de ${formatMeetingLong(id)}`
    const question = `Apagar a reunião ${name}?\n\nO áudio e a transcrição vão para a Lixeira do Windows, de onde dá para recuperar.`
    if (!window.confirm(question)) return
    setError(null)
    window.api.deleteMeeting(id).then(onDeleted, (e: unknown) => setError(errorMessage(e)))
  }

  const menu = [
    { label: 'Renomear', onSelect: () => setEditingTitle(true) },
    ...(meeting?.fileName && !naming
      ? [{ label: 'Gerar nome com o Claude', onSelect: generateName }]
      : []),
    ...(meeting?.hasRecording
      ? [{ label: 'Abrir a pasta do áudio', onSelect: () => void window.api.openRecordingDir(id) }]
      : []),
    ...(meeting?.hasRecording && meeting.fileName && !job
      ? [{ label: 'Transcrever de novo', onSelect: transcribe }]
      : []),
    ...(job?.state !== 'transcrevendo'
      ? [{ label: 'Apagar reunião', onSelect: remove, danger: true }]
      : [])
  ]

  return (
    <article className="meeting-view">
      <header className="meeting-header">
        {onBack && (
          <button className="icon-button" onClick={onBack} aria-label="Voltar para a lista">
            <Icon name="back" />
          </button>
        )}
        <MeetingTitle
          key={`${id}-${meeting?.title ?? ''}-${editingTitle}`}
          id={id}
          meeting={meeting}
          editing={editingTitle}
          onDone={() => setEditingTitle(false)}
        />
        {naming && <span className="muted small">Gerando nome…</span>}
        {meeting?.fileName && !editingTitle && (
          <button onClick={() => void window.api.openMeetingFile(id)}>
            <Icon name="open" />
            Abrir {meeting.fileName.endsWith('.md') ? '.md' : '.txt'}
          </button>
        )}
        {!editingTitle && <MoreMenu label="Mais ações" items={menu} />}
      </header>

      {error && <p className="error">{error}</p>}
      {!meeting && !error && <p className="muted">Carregando…</p>}

      {failure && (
        <div className="alert danger-alert" role="alert">
          Não foi possível transcrever: {failure.message}
        </div>
      )}

      {job && (
        <div className="state-card">
          {job.state === 'transcrevendo' ? (
            <>
              <span>Transcrevendo e separando as vozes…</span>
              <ProgressBar fraction={job.fraction} label="Transcrição" />
            </>
          ) : (
            <span>Na fila para transcrever.</span>
          )}
        </div>
      )}

      {meeting && !meeting.fileName && !job && meeting.hasRecording && (
        <div className="state-card">
          <span>Esta gravação ainda não foi transcrita.</span>
          {library.model?.installed && (
            <button className="accent" onClick={transcribe}>
              Transcrever
            </button>
          )}
        </div>
      )}

      {meeting?.legacyText != null && (
        <>
          {meeting.hasRecording && !job && (
            <div className="state-card">
              <span>Transcrita antes da separação de vozes.</span>
              <button className="accent" onClick={transcribe}>
                Transcrever de novo
              </button>
            </div>
          )}
          <pre className="legacy">{meeting.legacyText}</pre>
        </>
      )}

      {meeting && meeting.speakers.length > 0 && (
        <section className="section">
          <h3>Quem falou</h3>
          <ul className="speakers">
            {speakers.map((speaker) => (
              <SpeakerRow key={speaker.key} meetingId={id} speaker={speaker} library={library} />
            ))}
          </ul>
        </section>
      )}

      {meeting && meeting.segments.length > 0 && (
        <section className="section transcript">
          {meeting.segments.map((segment, i) => (
            <p key={i} className="line">
              <span className="time">{formatDuration(segment.start)}</span>
              <span className={`who ${speakerColor(segment.speaker)}`}>
                {labels.get(segment.speaker) ?? segment.speaker}
              </span>
              <span className="said">{segment.text}</span>
            </p>
          ))}
        </section>
      )}

      {meeting && meeting.fileName && meeting.segments.length === 0 && !meeting.legacyText && (
        <p className="muted">Nenhuma fala foi reconhecida nesta gravação.</p>
      )}
    </article>
  )
}

export function MeetingsPage({
  library,
  selectedId,
  onSelect,
  wide
}: {
  library: Library
  selectedId: string | null
  onSelect: (id: string | null) => void
  wide: boolean
}): React.JSX.Element {
  const notice =
    library.model && (!library.model.installed || !library.model.voicesInstalled) ? (
      <ModelNotice model={library.model} />
    ) : null

  if (!wide && selectedId) {
    return (
      <div className="page single">
        {notice}
        <MeetingView
          key={selectedId}
          id={selectedId}
          library={library}
          onBack={() => onSelect(null)}
          onDeleted={() => onSelect(null)}
        />
      </div>
    )
  }

  return (
    <div className={wide ? 'page split' : 'page single'}>
      {notice && <div className="page-notice">{notice}</div>}
      {library.error && <p className="error">{library.error}</p>}
      <MeetingList library={library} selectedId={selectedId} onSelect={onSelect} />
      {wide &&
        (selectedId ? (
          <MeetingView
            key={selectedId}
            id={selectedId}
            library={library}
            onBack={null}
            onDeleted={() => onSelect(null)}
          />
        ) : (
          (library.meetings?.length ?? 0) > 0 && (
            <div className="empty detail-empty muted">Escolha uma reunião na lista.</div>
          )
        ))}
    </div>
  )
}
