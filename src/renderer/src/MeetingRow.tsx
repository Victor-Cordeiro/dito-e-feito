import { useState } from 'react'
import type { MeetingMatch, MeetingSummary, TranscriptionJobStatus } from '../../shared/types'
import { IconButton, MoreMenu, type ConfirmOptions, type MenuItem } from './components'
import {
  formatDayCompact,
  formatSpoken,
  formatTime,
  highlightParts,
  joinNames,
  untitledName
} from './format'
import { useMeetingActions } from './hooks'
import { Icon } from './icons'

export function StatusChip({
  meeting,
  job
}: {
  meeting: MeetingSummary
  job: TranscriptionJobStatus | undefined
}): React.JSX.Element | null {
  if (job?.state === 'transcrevendo') {
    return <span className="chip accent">Transcrevendo {Math.round(job.fraction * 100)}%</span>
  }
  if (job) return <span className="chip">Na fila</span>
  if (!meeting.fileName && meeting.hasRecording) return <span className="chip">Sem texto</span>
  if (meeting.unknownVoices > 0) {
    return (
      <span className="chip attention">
        {meeting.unknownVoices} {meeting.unknownVoices === 1 ? 'voz sem nome' : 'vozes sem nome'}
      </span>
    )
  }
  return null
}

function Highlighted({ text, query }: { text: string; query: string }): React.JSX.Element {
  return (
    <>
      {highlightParts(text, query).map((part, i) =>
        part.hit ? <mark key={i}>{part.text}</mark> : <span key={i}>{part.text}</span>
      )}
    </>
  )
}

/**
 * Uma reunião na lista: abre ao clicar, e tem à mão renomear, gerar o nome, abrir o arquivo e
 * apagar. Em tela estreita, as ações ficam no menu "⋯".
 */
export function MeetingRow({
  meeting,
  job,
  match,
  query = '',
  showDay = false,
  onOpen,
  confirm
}: {
  meeting: MeetingSummary
  job: TranscriptionJobStatus | undefined
  match?: MeetingMatch
  query?: string
  showDay?: boolean
  onOpen: (id: string) => void
  confirm: (options: ConfirmOptions) => Promise<boolean>
}): React.JSX.Element {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(meeting.title ?? '')
  const actions = useMeetingActions(meeting, confirm)
  const busy = job?.state === 'transcrevendo'

  const title = meeting.title ?? untitledName(meeting.id)
  const meta = [
    showDay
      ? `${formatDayCompact(meeting.id)} · ${formatTime(meeting.id)}`
      : formatTime(meeting.id),
    meeting.durationSeconds !== null ? formatSpoken(meeting.durationSeconds) : null,
    meeting.participants.length > 0 ? joinNames(meeting.participants) : null
  ]
    .filter(Boolean)
    .join(' · ')

  const startEditing = (): void => {
    setValue(meeting.title ?? '')
    actions.clearError()
    setEditing(true)
  }

  const items: MenuItem[] = [
    { label: 'Renomear', icon: 'pencil', onSelect: startEditing },
    ...(meeting.fileName
      ? [
          {
            label: 'Gerar nome com o Claude',
            icon: 'sparkles' as const,
            onSelect: actions.generateName
          },
          {
            label: 'Abrir o arquivo',
            icon: 'open' as const,
            onSelect: () => void window.api.openMeetingFile(meeting.id)
          }
        ]
      : []),
    ...(!busy
      ? [{ label: 'Apagar', icon: 'trash' as const, onSelect: actions.remove, danger: true }]
      : [])
  ]

  if (editing) {
    return (
      <li className="row editing">
        <form
          className="row-rename"
          onSubmit={(event) => {
            event.preventDefault()
            void actions.rename(value).then((ok) => ok && setEditing(false))
          }}
        >
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={untitledName(meeting.id)}
            aria-label="Nome da reunião"
            maxLength={80}
            autoFocus
            onKeyDown={(event) => {
              if (event.key === 'Escape') setEditing(false)
            }}
          />
          <IconButton
            icon="check"
            label="Salvar o nome"
            onClick={() => void actions.rename(value).then((ok) => ok && setEditing(false))}
          />
          <IconButton icon="close" label="Cancelar" onClick={() => setEditing(false)} />
        </form>
        {actions.error && <p className="error row-error">{actions.error}</p>}
      </li>
    )
  }

  return (
    <li className="row" onClick={() => onOpen(meeting.id)}>
      <span className={`row-tile${meeting.fileName ? '' : ' muted-tile'}`} aria-hidden="true">
        {busy ? (
          <span className="spinner" />
        ) : (
          <Icon name={meeting.fileName ? 'transcripts' : 'voice'} size={20} />
        )}
      </span>
      <div className="row-text">
        <button
          type="button"
          className="row-title"
          onClick={(event) => {
            event.stopPropagation()
            onOpen(meeting.id)
          }}
        >
          {actions.naming ? 'Gerando nome…' : <Highlighted text={title} query={query} />}
        </button>
        <span className="row-meta">
          <Highlighted text={meta} query={query} />
        </span>
        {match && (
          <span className="row-snippet">
            <Highlighted text={match.snippet} query={query} />
            {match.matches > 1 && <span className="muted"> · mais {match.matches - 1}</span>}
          </span>
        )}
        {actions.error && <span className="error row-error">{actions.error}</span>}
      </div>
      <StatusChip meeting={meeting} job={job} />
      <div className="row-actions">
        <IconButton icon="pencil" label="Renomear" onClick={startEditing} />
        {meeting.fileName && (
          <IconButton
            icon="sparkles"
            label="Gerar nome com o Claude"
            onClick={actions.generateName}
            busy={actions.naming}
          />
        )}
        {meeting.fileName && (
          <IconButton
            icon="open"
            label="Abrir o arquivo"
            onClick={() => void window.api.openMeetingFile(meeting.id)}
          />
        )}
        {!busy && <IconButton icon="trash" label="Apagar" onClick={actions.remove} danger />}
      </div>
      <MoreMenu className="row-more" label="Ações" items={items} />
      <span className="row-chevron" aria-hidden="true">
        <Icon name="chevronRight" size={16} />
      </span>
    </li>
  )
}
