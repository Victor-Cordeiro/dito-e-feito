import { useEffect, useMemo, useState } from 'react'
import type { MeetingDetail, MeetingSpeaker } from '../../shared/types'
import {
  Avatar,
  IconButton,
  MoreMenu,
  ProgressBar,
  type ConfirmOptions,
  type MenuItem
} from './components'
import { errorMessage } from './errors'
import {
  formatDay,
  formatDuration,
  formatSpoken,
  formatTime,
  personColor,
  untitledName
} from './format'
import { useMeetingActions, type Library } from './hooks'
import { Icon } from './icons'
import { parseLegacy } from './legacy'
import { VoiceNamer } from './VoiceNamer'

interface Turn {
  label: string
  kind: 'eu' | 'desconhecido' | undefined
  start: number
  text: string
}

/** O que foi dito, em blocos por pessoa. O nome só aparece quando quem fala muda. */
function Transcript({ turns }: { turns: Turn[] }): React.JSX.Element {
  return (
    <div className="transcript">
      {turns.map((turn, i) => {
        const continued = i > 0 && turns[i - 1].label === turn.label
        return (
          <div key={i} className={continued ? 'turn continued' : 'turn'}>
            <span className="turn-avatar">
              {!continued && <Avatar name={turn.label} kind={turn.kind} size={32} />}
            </span>
            <div className="turn-body">
              {!continued && (
                <div className="turn-head">
                  <span className={`turn-name fg-${personColor(turn.label, turn.kind)}`}>
                    {turn.label}
                  </span>
                  <span className="turn-time">{formatDuration(turn.start)}</span>
                </div>
              )}
              <p title={continued ? formatDuration(turn.start) : undefined}>{turn.text}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function avatarKind(speaker: MeetingSpeaker | undefined): 'eu' | 'desconhecido' | undefined {
  if (speaker?.kind === 'eu') return 'eu'
  if (!speaker || speaker.kind === 'desconhecido') return 'desconhecido'
  return undefined
}

function PersonRow({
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
      ? 'Você'
      : speaker.kind === 'equipe'
        ? speaker.recognized
          ? 'Reconhecido pela voz'
          : 'Equipe'
        : speaker.kind === 'nomeado'
          ? 'Voz não guardada'
          : 'Sem nome'
  const unknown = speaker.kind === 'desconhecido' && speaker.canSaveVoice

  return (
    <li className={unknown ? 'person unknown' : 'person'}>
      <Avatar name={speaker.label} kind={avatarKind(speaker)} size={36} />
      <div className="person-text">
        <span className="person-name">{speaker.label}</span>
        <span className="person-note">
          {note} · falou {formatSpoken(speaker.seconds)}
        </span>
      </div>
      {speaker.canSaveVoice && (
        <VoiceNamer meetingId={meetingId} speaker={speaker} members={library.team?.members ?? []} />
      )}
    </li>
  )
}

/** Nome da reunião, com edição no lugar. */
function TitleEditor({
  id,
  initial,
  onSave,
  onCancel,
  error
}: {
  id: string
  initial: string
  onSave: (title: string) => void
  onCancel: () => void
  error: string | null
}): React.JSX.Element {
  const [value, setValue] = useState(initial)
  return (
    <form
      className="title-form"
      onSubmit={(event) => {
        event.preventDefault()
        onSave(value)
      }}
    >
      <input
        className="title-input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={untitledName(id)}
        aria-label="Nome da reunião"
        maxLength={80}
        autoFocus
        onKeyDown={(event) => {
          if (event.key === 'Escape') onCancel()
        }}
      />
      <div className="title-form-actions">
        <button type="button" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="tinted">
          Salvar
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  )
}

/** A reunião aberta: nome, quem falou e o texto. */
export function MeetingPage({
  id,
  library,
  confirm,
  onDeleted
}: {
  id: string
  library: Library
  confirm: (options: ConfirmOptions) => Promise<boolean>
  onDeleted: () => void
}): React.JSX.Element {
  const [meeting, setMeeting] = useState<MeetingDetail | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const job = library.jobs.get(id)
  const failure = library.failures.find((f) => f.id === id)
  const actions = useMeetingActions({ id, title: meeting?.title ?? null }, confirm, onDeleted)

  useEffect(() => {
    let current = true
    window.api.getMeeting(id).then(
      (detail) => {
        if (!current) return
        setMeeting(detail)
        setLoadError(null)
      },
      (e: unknown) => current && setLoadError(errorMessage(e))
    )
    return () => {
      current = false
    }
  }, [id, library.version])

  const transcribe = (): void => {
    library.dismissFailure(id)
    window.api.queueTranscriptions([id]).catch((e) => setLoadError(errorMessage(e)))
  }

  const selfName = library.team?.selfName ?? 'Eu'
  const turns = useMemo((): Turn[] => {
    if (!meeting) return []
    if (meeting.legacyText != null) {
      // Nas antigas, "Eu" é o microfone e "Outros" é o som do computador, sem separar vozes.
      return parseLegacy(meeting.legacyText).map((turn) => ({
        label: turn.speaker === 'Eu' ? selfName : turn.speaker || 'Outros',
        kind: turn.speaker === 'Eu' ? 'eu' : 'desconhecido',
        start: turn.start,
        text: turn.text
      }))
    }
    const speakers = new Map(meeting.speakers.map((s) => [s.key, s]))
    return meeting.segments.map((segment) => {
      const speaker = speakers.get(segment.speaker)
      return {
        label: speaker?.label ?? segment.speaker,
        kind: avatarKind(speaker),
        start: segment.start,
        text: segment.text
      }
    })
  }, [meeting, selfName])
  // Vozes sem nome primeiro: é o que falta fazer nesta reunião.
  const people = useMemo(
    () =>
      [...(meeting?.speakers ?? [])].sort(
        (a, b) =>
          Number(b.kind === 'desconhecido' && b.canSaveVoice) -
            Number(a.kind === 'desconhecido' && a.canSaveVoice) || b.seconds - a.seconds
      ),
    [meeting]
  )
  const unknownCount = people.filter((p) => p.kind === 'desconhecido' && p.canSaveVoice).length

  const more: MenuItem[] = [
    ...(meeting?.hasRecording
      ? [
          {
            label: 'Abrir a pasta do áudio',
            icon: 'folder' as const,
            onSelect: () => void window.api.openRecordingDir(id)
          }
        ]
      : []),
    ...(meeting?.hasRecording && meeting.fileName && !job
      ? [{ label: 'Transcrever de novo', icon: 'refresh' as const, onSelect: transcribe }]
      : [])
  ]

  const title = meeting?.title ?? untitledName(id)
  const facts = [
    meeting?.durationSeconds != null ? formatSpoken(meeting.durationSeconds) : null,
    meeting && meeting.participants.length > 0
      ? `${meeting.participants.length} ${meeting.participants.length === 1 ? 'pessoa' : 'pessoas'}`
      : null
  ].filter(Boolean)

  return (
    <article className="page meeting-page">
      <header className="meeting-head">
        <span className="eyebrow">
          {formatDay(id)} · {formatTime(id)}
        </span>
        {editing ? (
          <TitleEditor
            id={id}
            initial={meeting?.title ?? ''}
            error={actions.error}
            onCancel={() => setEditing(false)}
            onSave={(value) => void actions.rename(value).then((ok) => ok && setEditing(false))}
          />
        ) : (
          <h1 className="meeting-title">{actions.naming ? 'Gerando nome…' : title}</h1>
        )}
        {!editing && (
          <div className="meeting-bar">
            {facts.length > 0 && <span className="meeting-facts">{facts.join(' · ')}</span>}
            <div className="meeting-actions">
              <IconButton icon="pencil" label="Renomear" onClick={() => setEditing(true)} />
              {meeting?.fileName && (
                <IconButton
                  icon="sparkles"
                  label="Gerar nome com o Claude"
                  onClick={actions.generateName}
                  busy={actions.naming}
                />
              )}
              {meeting?.fileName && (
                <IconButton
                  icon="open"
                  label={`Abrir o ${meeting.fileName.endsWith('.md') ? '.md' : '.txt'}`}
                  onClick={() => void window.api.openMeetingFile(id)}
                />
              )}
              <MoreMenu label="Mais ações" items={more} />
              {job?.state !== 'transcrevendo' && (
                <IconButton icon="trash" label="Apagar reunião" onClick={actions.remove} danger />
              )}
            </div>
          </div>
        )}
        {!editing && actions.error && <p className="error">{actions.error}</p>}
      </header>

      {loadError && <p className="error">{loadError}</p>}
      {!meeting && !loadError && <p className="muted">Carregando…</p>}

      {failure && (
        <div className="notice danger" role="alert">
          <span className="notice-icon">
            <Icon name="info" />
          </span>
          <div className="notice-main">
            <strong>Não foi possível transcrever</strong>
            <span className="small">{failure.message}</span>
          </div>
          <button type="button" className="tinted" onClick={transcribe}>
            Tentar de novo
          </button>
        </div>
      )}

      {job && (
        <div className="notice">
          <span className="notice-icon">
            <span className="spinner" />
          </span>
          <div className="notice-main">
            <strong>
              {job.state === 'transcrevendo'
                ? `Transcrevendo e separando as vozes · ${Math.round(job.fraction * 100)}%`
                : 'Na fila para transcrever'}
            </strong>
            {job.state === 'transcrevendo' && (
              <ProgressBar fraction={job.fraction} label="Transcrição" />
            )}
          </div>
        </div>
      )}

      {meeting && !meeting.fileName && !job && meeting.hasRecording && (
        <div className="notice">
          <span className="notice-icon">
            <Icon name="voice" />
          </span>
          <div className="notice-main">
            <strong>Esta gravação ainda não foi transcrita</strong>
          </div>
          {library.model?.installed && (
            <button type="button" className="tinted" onClick={transcribe}>
              Transcrever
            </button>
          )}
        </div>
      )}

      {meeting && people.length > 0 && (
        <section className="group">
          <h2 className="group-title">
            Quem falou
            {unknownCount > 0 && <span className="chip attention">{unknownCount} sem nome</span>}
          </h2>
          <ul className="list people">
            {people.map((speaker) => (
              <PersonRow key={speaker.key} meetingId={id} speaker={speaker} library={library} />
            ))}
          </ul>
        </section>
      )}

      {meeting?.legacyText != null && meeting.hasRecording && !job && (
        <div className="notice">
          <span className="notice-icon">
            <Icon name="info" />
          </span>
          <div className="notice-main">
            <strong>Transcrita antes da separação de vozes</strong>
            <span className="small muted">Transcreva de novo para saber quem disse o quê.</span>
          </div>
          <button type="button" className="tinted" onClick={transcribe}>
            Transcrever de novo
          </button>
        </div>
      )}

      {turns.length > 0 && (
        <section className="group">
          <h2 className="group-title">Transcrição</h2>
          <Transcript turns={turns} />
        </section>
      )}

      {meeting && meeting.fileName && turns.length === 0 && (
        <p className="muted">Nenhuma fala foi reconhecida nesta gravação.</p>
      )}
    </article>
  )
}
