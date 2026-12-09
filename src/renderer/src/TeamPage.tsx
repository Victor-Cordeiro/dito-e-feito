import { useId, useState } from 'react'
import type { TeamMember } from '../../shared/types'
import { MoreMenu } from './components'
import { errorMessage } from './errors'
import type { Library } from './hooks'

function useAction(): {
  busy: boolean
  error: string | null
  run: (action: () => Promise<unknown>, onDone?: () => void) => void
} {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const run = (action: () => Promise<unknown>, onDone?: () => void): void => {
    setBusy(true)
    setError(null)
    action().then(
      () => {
        setBusy(false)
        onDone?.()
      },
      (e: unknown) => {
        setBusy(false)
        setError(errorMessage(e))
      }
    )
  }
  return { busy, error, run }
}

function SelfName({ name }: { name: string }): React.JSX.Element {
  const [value, setValue] = useState(name)
  const { busy, error, run } = useAction()
  const inputId = useId()
  const changed = value.trim() !== name && value.trim().length > 0

  return (
    <form
      className="card form-row"
      onSubmit={(event) => {
        event.preventDefault()
        if (changed) run(() => window.api.setSelfName(value.trim()))
      }}
    >
      <label htmlFor={inputId}>Seu nome nas transcrições</label>
      <div className="inline-form">
        <input
          id={inputId}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={60}
        />
        {changed && (
          <button type="submit" className="accent" disabled={busy}>
            Salvar
          </button>
        )}
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  )
}

function MemberRow({ member }: { member: TeamMember }): React.JSX.Element {
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(member.name)
  const { busy, error, run } = useAction()

  if (renaming) {
    return (
      <li className="member">
        <form
          className="inline-form"
          onSubmit={(event) => {
            event.preventDefault()
            run(
              () => window.api.renameTeamMember(member.id, name.trim()),
              () => setRenaming(false)
            )
          }}
        >
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            aria-label={`Novo nome de ${member.name}`}
            autoFocus
          />
          <button type="submit" className="accent" disabled={busy || !name.trim()}>
            Salvar
          </button>
          <button type="button" onClick={() => setRenaming(false)} disabled={busy}>
            Cancelar
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </li>
    )
  }

  const items = [
    { label: 'Renomear', onSelect: () => setRenaming(true) },
    ...(member.voiceSamples > 0
      ? [
          {
            label: 'Apagar a voz guardada',
            onSelect: () => {
              if (window.confirm(`Apagar as amostras de voz de ${member.name}?`)) {
                run(() => window.api.forgetTeamVoice(member.id))
              }
            }
          }
        ]
      : []),
    {
      label: 'Remover da equipe',
      danger: true,
      onSelect: () => {
        if (window.confirm(`Remover ${member.name} da equipe e apagar a voz guardada?`)) {
          run(() => window.api.removeTeamMember(member.id))
        }
      }
    }
  ]

  return (
    <li className="member">
      <div className="member-main">
        <span className="member-name">{member.name}</span>
        <span className={member.voiceSamples > 0 ? 'muted small' : 'small attention-text'}>
          {member.voiceSamples > 0
            ? `Reconhecida pela voz · ${member.voiceSamples} ${member.voiceSamples === 1 ? 'amostra' : 'amostras'}`
            : 'Sem voz ainda: nomeie esta pessoa numa reunião'}
        </span>
      </div>
      <MoreMenu label={`Ações para ${member.name}`} items={items} />
      {error && <p className="error">{error}</p>}
    </li>
  )
}

function AddMember(): React.JSX.Element {
  const [name, setName] = useState('')
  const [consent, setConsent] = useState(false)
  const { busy, error, run } = useAction()
  const nameId = useId()
  const consentId = useId()

  return (
    <form
      className="add-member"
      onSubmit={(event) => {
        event.preventDefault()
        run(
          () => window.api.addTeamMember(name.trim(), true),
          () => {
            setName('')
            setConsent(false)
          }
        )
      }}
    >
      <label htmlFor={nameId} className="sr-only">
        Nome
      </label>
      <div className="inline-form">
        <input
          id={nameId}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nome de quem participa das reuniões"
          maxLength={60}
        />
        <button type="submit" className="accent" disabled={busy || !name.trim() || !consent}>
          Adicionar
        </button>
      </div>
      <label htmlFor={consentId} className="consent">
        <input
          id={consentId}
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
        />
        Essa pessoa concordou em ter a voz guardada neste computador
      </label>
      {error && <p className="error">{error}</p>}
    </form>
  )
}

export function TeamPage({ library }: { library: Library }): React.JSX.Element {
  const team = library.team
  if (!team) return <div className="page single" />

  return (
    <div className="page single narrow">
      <SelfName key={team.selfName} name={team.selfName} />

      <section className="card">
        <div className="card-title">
          <h2>Equipe</h2>
          <details className="info">
            <summary aria-label="Como funciona o reconhecimento de voz">i</summary>
            <div className="info-body">
              <p>
                Nomeie uma voz numa reunião e o app passa a reconhecer essa pessoa nas próximas, e
                também nas reuniões antigas em que ela aparece sem nome.
              </p>
              <p>
                As vozes ficam só neste computador, na pasta de dados do app. Apagar a voz ou
                remover a pessoa apaga as amostras.
              </p>
            </div>
          </details>
        </div>

        {team.members.length === 0 ? (
          <p className="muted">
            Ninguém na equipe ainda. Adicione abaixo ou nomeie uma voz numa reunião.
          </p>
        ) : (
          <ul className="members">
            {team.members.map((member) => (
              <MemberRow key={`${member.id}-${member.name}`} member={member} />
            ))}
          </ul>
        )}

        <AddMember />
      </section>
    </div>
  )
}
