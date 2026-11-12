import { useCallback, useEffect, useState } from 'react'
import type { MeetingFile } from '../../shared/types'

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' })

function App(): React.JSX.Element {
  const [dataDir, setDataDir] = useState('')
  const [meetings, setMeetings] = useState<MeetingFile[]>([])
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(
    () =>
      window.api.listMeetings().then(
        (list) => {
          setMeetings(list)
          setError(null)
        },
        (e: unknown) => setError(e instanceof Error ? e.message : String(e))
      ),
    []
  )

  useEffect(() => {
    window.api.getDataDir().then(setDataDir)
    refresh()
  }, [refresh])

  return (
    <main className="app">
      <header className="header">
        <h1>Dito e Feito</h1>
        <p>O que foi dito na reunião vira registro e tarefa.</p>
      </header>

      <section className="card">
        <h2>Gravação</h2>
        <p className="muted">
          A captura de áudio ainda não foi implementada. É o próximo passo do desenvolvimento.
        </p>
        <button disabled>Iniciar gravação</button>
      </section>

      <section className="card">
        <div className="card-title">
          <h2>Reuniões</h2>
          <div className="actions">
            <button onClick={refresh}>Atualizar</button>
            <button onClick={() => window.api.openDataDir()}>Abrir pasta</button>
          </div>
        </div>

        {error && <p className="error">Não foi possível ler a pasta de reuniões: {error}</p>}

        {!error && meetings.length === 0 && <p className="muted">Nenhuma reunião salva ainda.</p>}

        {meetings.length > 0 && (
          <ul className="meetings">
            {meetings.map((meeting) => (
              <li key={meeting.path}>
                <span>{meeting.fileName}</span>
                <time dateTime={meeting.modifiedAt}>
                  {dateFormat.format(new Date(meeting.modifiedAt))}
                </time>
              </li>
            ))}
          </ul>
        )}

        {dataDir && <p className="path">{dataDir}</p>}
      </section>
    </main>
  )
}

export default App
