import { useMemo, useState } from 'react'
import { ProgressBar, type ConfirmOptions } from './components'
import { filterStart, formatSpoken, meetingDate, untitledName } from './format'
import type { Library } from './hooks'
import { Icon, type IconName } from './icons'
import { MeetingRow } from './MeetingRow'
import { ModelNotice } from './ModelNotice'

const RECENT = 5

const todayFormat = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
})

function ModuleTile({
  icon,
  title,
  lines,
  onOpen
}: {
  icon: IconName
  title: string
  lines: string[]
  onOpen: () => void
}): React.JSX.Element {
  return (
    <button type="button" className="tile" onClick={onOpen}>
      <span className="tile-icon">
        <Icon name={icon} size={22} />
      </span>
      <span className="tile-title">{title}</span>
      {lines.map((line) => (
        <span key={line} className="tile-line">
          {line}
        </span>
      ))}
      <span className="tile-chevron" aria-hidden="true">
        <Icon name="chevronRight" size={16} />
      </span>
    </button>
  )
}

/** Tela inicial: os módulos, o que está pendente e as reuniões mais recentes. */
export function HomePage({
  library,
  onOpenMeeting,
  onOpenModule,
  confirm
}: {
  library: Library
  onOpenMeeting: (id: string) => void
  onOpenModule: (module: 'transcricoes' | 'equipe') => void
  confirm: (options: ConfirmOptions) => Promise<boolean>
}): React.JSX.Element {
  const [now] = useState(() => new Date())
  const meetings = useMemo(() => library.meetings ?? [], [library.meetings])
  const team = library.team

  const week = meetings.filter((m) => meetingDate(m.id) >= filterStart(7, now))
  const weekSeconds = week.reduce((sum, m) => sum + (m.durationSeconds ?? 0), 0)
  const unnamed = meetings.filter((m) => m.unknownVoices > 0)
  const unnamedVoices = unnamed.reduce((sum, m) => sum + m.unknownVoices, 0)
  const pending = meetings.filter((m) => m.hasRecording && !m.fileName && !library.jobs.has(m.id))
  const running = [...library.jobs.values()].find((job) => job.state === 'transcrevendo')
  const runningMeeting = running && meetings.find((m) => m.id === running.id)
  const recognized = team?.members.filter((m) => m.voiceSamples > 0).length ?? 0

  const showModel = library.model && (!library.model.installed || !library.model.voicesInstalled)

  const today = todayFormat.format(now)

  return (
    <div className="page">
      <header className="page-header">
        <span className="eyebrow">{today}</span>
        <h1>Início</h1>
      </header>

      {showModel && library.model && <ModelNotice model={library.model} />}

      <div className="tiles">
        <ModuleTile
          icon="transcripts"
          title="Transcrições"
          lines={[
            meetings.length === 0
              ? 'Nenhuma ainda'
              : `${meetings.length} ${meetings.length === 1 ? 'reunião' : 'reuniões'}`,
            week.length > 0
              ? `${week.length} nos últimos 7 dias · ${formatSpoken(weekSeconds)}`
              : 'Nenhuma nos últimos 7 dias'
          ]}
          onOpen={() => onOpenModule('transcricoes')}
        />
        <ModuleTile
          icon="team"
          title="Equipe"
          lines={[
            team
              ? `${team.members.length} ${team.members.length === 1 ? 'pessoa' : 'pessoas'}`
              : '…',
            team && team.members.length > 0
              ? `${recognized} reconhecida${recognized === 1 ? '' : 's'} pela voz`
              : 'Ninguém cadastrado'
          ]}
          onOpen={() => onOpenModule('equipe')}
        />
      </div>

      {(running || unnamed.length > 0 || pending.length > 0) && (
        <section className="group">
          <h2 className="group-title">Para fazer</h2>
          <ul className="list">
            {running && (
              <li className="row static">
                <span className="row-tile">
                  <span className="spinner" />
                </span>
                <div className="row-text">
                  <span className="row-title-text">
                    Transcrevendo {runningMeeting?.title ?? untitledName(running.id).toLowerCase()}
                  </span>
                  <ProgressBar fraction={running.fraction} label="Transcrição" />
                </div>
              </li>
            )}
            {unnamed.length > 0 && (
              <li className="row" onClick={() => onOpenMeeting(unnamed[0].id)}>
                <span className="row-tile attention-tile">
                  <Icon name="voice" size={20} />
                </span>
                <div className="row-text">
                  <button
                    type="button"
                    className="row-title"
                    onClick={(event) => {
                      event.stopPropagation()
                      onOpenMeeting(unnamed[0].id)
                    }}
                  >
                    Dar nome a {unnamedVoices} {unnamedVoices === 1 ? 'voz' : 'vozes'}
                  </button>
                  <span className="row-meta">
                    Em {unnamed.length} {unnamed.length === 1 ? 'reunião' : 'reuniões'}. Uma vez
                    nomeada, a pessoa é reconhecida nas próximas.
                  </span>
                </div>
                <span className="row-chevron" aria-hidden="true">
                  <Icon name="chevronRight" size={16} />
                </span>
              </li>
            )}
            {pending.length > 0 && (
              <li className="row static">
                <span className="row-tile muted-tile">
                  <Icon name="transcripts" size={20} />
                </span>
                <div className="row-text">
                  <span className="row-title-text">
                    {pending.length} {pending.length === 1 ? 'gravação' : 'gravações'} sem texto
                  </span>
                </div>
                {library.model?.installed && (
                  <button
                    type="button"
                    className="tinted"
                    onClick={() => void window.api.queueTranscriptions(pending.map((m) => m.id))}
                  >
                    Transcrever
                  </button>
                )}
              </li>
            )}
          </ul>
        </section>
      )}

      <section className="group">
        <div className="group-head">
          <h2 className="group-title">Recentes</h2>
          {meetings.length > RECENT && (
            <button
              type="button"
              className="text-button"
              onClick={() => onOpenModule('transcricoes')}
            >
              Ver todas
            </button>
          )}
        </div>
        {library.meetings && meetings.length === 0 ? (
          <div className="empty-state">
            <Icon name="voice" size={36} />
            <strong>Grave a primeira reunião</strong>
            <span className="muted">
              Clique em Gravar quando a chamada começar, aqui ou no botão flutuante. Funciona com
              Discord, Meet, Zoom e qualquer outro.
            </span>
          </div>
        ) : (
          <ul className="list">
            {meetings.slice(0, RECENT).map((meeting) => (
              <MeetingRow
                key={`${meeting.id}-${meeting.title ?? ''}`}
                meeting={meeting}
                job={library.jobs.get(meeting.id)}
                showDay
                onOpen={onOpenMeeting}
                confirm={confirm}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
