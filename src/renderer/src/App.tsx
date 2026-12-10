import { useState } from 'react'
import type { DateFilterValue } from './dateRanges'
import { HomePage } from './HomePage'
import { useLibrary, useWidgetVisible } from './hooks'
import { Icon, type IconName } from './icons'
import { Logo } from './Logo'
import { MeetingPage } from './MeetingPage'
import { RecorderBar } from './RecorderBar'
import { SettingsPage } from './SettingsPage'
import { TeamPage } from './TeamPage'
import { TranscriptsPage } from './TranscriptsPage'
import { useConfirm } from './useConfirm'

type Module = 'inicio' | 'transcricoes' | 'equipe' | 'config'

const MODULES: { id: Module; label: string; icon: IconName }[] = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'transcricoes', label: 'Transcrições', icon: 'transcripts' },
  { id: 'equipe', label: 'Equipe', icon: 'team' },
  { id: 'config', label: 'Configurações', icon: 'settings' }
]

function App(): React.JSX.Element {
  const library = useLibrary()
  const widgetVisible = useWidgetVisible()
  const [confirmDialog, confirm] = useConfirm()
  const [module, setModule] = useState<Module>('inicio')
  const [openId, setOpenId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({ kind: 'todas' })

  const unknownVoices = (library.meetings ?? []).reduce((n, m) => n + m.unknownVoices, 0)
  // Uma reunião apagada em outro lugar some da lista: volta para o módulo.
  const openMeeting =
    openId && library.meetings && !library.meetings.some((m) => m.id === openId) ? null : openId

  const go = (next: Module): void => {
    setModule(next)
    setOpenId(null)
  }

  const nav = (className: string): React.JSX.Element => (
    <nav className={className} aria-label="Módulos">
      {MODULES.map((item) => (
        <button
          type="button"
          key={item.id}
          className={module === item.id ? 'nav-item active' : 'nav-item'}
          aria-current={module === item.id ? 'page' : undefined}
          onClick={() => go(item.id)}
        >
          <Icon name={item.icon} size={20} />
          <span className="nav-label">{item.label}</span>
          {item.id === 'transcricoes' && unknownVoices > 0 && (
            <span className="nav-count" title={`${unknownVoices} vozes sem nome`}>
              {unknownVoices}
            </span>
          )}
        </button>
      ))}
    </nav>
  )

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <Logo size={30} />
          <span className="brand-name">Dito e Feito</span>
        </div>
        {nav('side-nav')}
      </aside>

      <div className="main">
        <header className="toolbar">
          {openMeeting ? (
            <button type="button" className="back-button" onClick={() => setOpenId(null)}>
              <Icon name="chevronLeft" size={20} />
              {MODULES.find((m) => m.id === module)?.label}
            </button>
          ) : (
            <div className="brand compact">
              <Logo size={26} />
              <span className="brand-name">Dito e Feito</span>
            </div>
          )}
          <div className="toolbar-end">
            {widgetVisible === false && (
              <button
                type="button"
                className="icon-button"
                onClick={() => void window.api.setWidgetVisible(true)}
                aria-label="Mostrar o botão flutuante"
                title="Mostrar o botão flutuante"
              >
                <Icon name="floating" />
              </button>
            )}
            <RecorderBar />
          </div>
        </header>

        <main className="content" key={`${module}-${openMeeting ?? ''}`}>
          {openMeeting ? (
            <MeetingPage
              id={openMeeting}
              library={library}
              confirm={confirm}
              onDeleted={() => setOpenId(null)}
            />
          ) : module === 'inicio' ? (
            <HomePage
              library={library}
              confirm={confirm}
              onOpenMeeting={setOpenId}
              onOpenModule={go}
            />
          ) : module === 'transcricoes' ? (
            <TranscriptsPage
              library={library}
              confirm={confirm}
              onOpen={setOpenId}
              query={query}
              onQuery={setQuery}
              dateFilter={dateFilter}
              onDateFilter={setDateFilter}
            />
          ) : module === 'equipe' ? (
            <TeamPage library={library} confirm={confirm} />
          ) : (
            <SettingsPage library={library} />
          )}
          {library.error && <p className="error">{library.error}</p>}
        </main>

        {nav('tab-bar')}
      </div>

      {confirmDialog}
    </div>
  )
}

export default App
