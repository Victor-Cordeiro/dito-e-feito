import { useState } from 'react'
import { useLibrary, useWideScreen, useWidgetVisible } from './hooks'
import { Icon } from './icons'
import { MeetingsPage } from './MeetingsPage'
import { RecorderBar } from './RecorderBar'
import { TeamPage } from './TeamPage'

type Tab = 'reunioes' | 'equipe'

/** Largura a partir da qual a lista e a reunião aberta ficam lado a lado. */
const SPLIT_WIDTH = 900

function App(): React.JSX.Element {
  const library = useLibrary()
  const wide = useWideScreen(SPLIT_WIDTH)
  const widgetVisible = useWidgetVisible()
  const [tab, setTab] = useState<Tab>('reunioes')
  const [chosenId, setChosenId] = useState<string | null>(null)

  // Na tela larga, sem nada escolhido, abre a reunião mais recente.
  const selectedId = chosenId ?? (wide ? (library.meetings?.[0]?.id ?? null) : null)
  const unknownVoices = (library.meetings ?? []).reduce((n, m) => n + m.unknownVoices, 0)

  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">Dito e Feito</span>
        <nav className="tabs" aria-label="Seções">
          <button
            className={tab === 'reunioes' ? 'tab active' : 'tab'}
            aria-current={tab === 'reunioes' ? 'page' : undefined}
            onClick={() => setTab('reunioes')}
          >
            Reuniões
            {unknownVoices > 0 && (
              <span className="tab-count" title={`${unknownVoices} vozes sem nome`}>
                {unknownVoices}
              </span>
            )}
          </button>
          <button
            className={tab === 'equipe' ? 'tab active' : 'tab'}
            aria-current={tab === 'equipe' ? 'page' : undefined}
            onClick={() => setTab('equipe')}
          >
            Equipe
          </button>
        </nav>
        <RecorderBar />
        {widgetVisible === false && (
          <button
            className="icon-button"
            onClick={() => void window.api.setWidgetVisible(true)}
            aria-label="Mostrar o botão flutuante"
            title="Mostrar o botão flutuante"
          >
            <Icon name="floating" />
          </button>
        )}
      </header>

      <main className="content">
        {tab === 'reunioes' ? (
          <MeetingsPage
            library={library}
            selectedId={selectedId}
            onSelect={setChosenId}
            wide={wide}
          />
        ) : (
          <TeamPage library={library} />
        )}
      </main>
    </div>
  )
}

export default App
