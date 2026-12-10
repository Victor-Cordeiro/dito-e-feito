import { useMemo, useState } from 'react'
import type { MeetingSummary } from '../../shared/types'
import type { ConfirmOptions } from './components'
import { DateFilter } from './DateFilter'
import { matchesDate, type DateFilterValue } from './dateRanges'
import { foldText, formatDay, meetingGroup } from './format'
import { useMeetingSearch, type Library } from './hooks'
import { Icon } from './icons'
import { MeetingRow } from './MeetingRow'

/** Texto da própria reunião que a busca também olha: nome, dia e pessoas. */
function headline(meeting: MeetingSummary): string {
  return foldText(
    `${meeting.title ?? ''} ${formatDay(meeting.id)} ${meeting.participants.join(' ')}`
  )
}

export function TranscriptsPage({
  library,
  onOpen,
  confirm,
  dateFilter,
  onDateFilter,
  query,
  onQuery
}: {
  library: Library
  onOpen: (id: string) => void
  confirm: (options: ConfirmOptions) => Promise<boolean>
  dateFilter: DateFilterValue
  onDateFilter: (value: DateFilterValue) => void
  query: string
  onQuery: (query: string) => void
}): React.JSX.Element {
  const meetings = useMemo(() => library.meetings ?? [], [library.meetings])
  const contentMatches = useMeetingSearch(query)
  const [now] = useState(() => new Date())

  const pending = meetings.filter((m) => m.hasRecording && !m.fileName && !library.jobs.has(m.id))

  const shown = useMemo(() => {
    const needle = foldText(query.trim())
    return meetings.filter((m) => {
      if (!matchesDate(m.id, dateFilter, now)) return false
      if (!needle) return true
      return headline(m).includes(needle) || (contentMatches?.has(m.id) ?? false)
    })
  }, [meetings, dateFilter, query, contentMatches, now])

  const groups = useMemo(() => {
    const result: { name: string; items: MeetingSummary[] }[] = []
    for (const meeting of shown) {
      const name = meetingGroup(meeting.id, now)
      const last = result[result.length - 1]
      if (last?.name === name) last.items.push(meeting)
      else result.push({ name, items: [meeting] })
    }
    return result
  }, [shown, now])

  const filtering = query.trim().length > 0 || dateFilter.kind !== 'todas'

  return (
    <div className="page">
      <header className="page-header">
        <h1>Transcrições</h1>
        {library.meetings && (
          <span className="page-count">
            {filtering ? `${shown.length} de ${meetings.length}` : meetings.length}
          </span>
        )}
      </header>

      <div className="toolbar-row">
        <label className="search">
          <Icon name="search" size={17} />
          <input
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Buscar por assunto, nome ou pessoa"
            aria-label="Buscar nas transcrições"
          />
        </label>
        <DateFilter value={dateFilter} onChange={onDateFilter} />
        {pending.length > 1 && library.model?.installed && (
          <button
            type="button"
            className="tinted"
            onClick={() => void window.api.queueTranscriptions(pending.map((m) => m.id))}
          >
            Transcrever {pending.length} sem texto
          </button>
        )}
      </div>

      {!library.meetings && <p className="muted">Carregando…</p>}

      {library.meetings && meetings.length === 0 && (
        <div className="empty-state">
          <Icon name="transcripts" size={36} />
          <strong>Nenhuma transcrição ainda</strong>
          <span className="muted">
            Quando a chamada começar, clique em Gravar. O texto aparece aqui quando você parar.
          </span>
        </div>
      )}

      {meetings.length > 0 && shown.length === 0 && (
        <div className="empty-state">
          <Icon name="search" size={32} />
          <strong>Nada encontrado</strong>
          <span className="muted">
            {query.trim() ? `Nenhuma reunião fala em “${query.trim()}”` : 'Nenhuma reunião'}
            {dateFilter.kind !== 'todas' ? ' nesse período.' : '.'}
          </span>
          <button
            type="button"
            className="tinted"
            onClick={() => {
              onQuery('')
              onDateFilter({ kind: 'todas' })
            }}
          >
            Limpar a busca
          </button>
        </div>
      )}

      {groups.map((group) => (
        <section className="group" key={group.name}>
          <h2 className="group-title">{group.name}</h2>
          <ul className="list">
            {group.items.map((meeting) => (
              <MeetingRow
                key={`${meeting.id}-${meeting.title ?? ''}`}
                meeting={meeting}
                job={library.jobs.get(meeting.id)}
                match={contentMatches?.get(meeting.id)}
                query={query}
                showDay={group.name !== 'Hoje' && group.name !== 'Ontem'}
                onOpen={onOpen}
                confirm={confirm}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
