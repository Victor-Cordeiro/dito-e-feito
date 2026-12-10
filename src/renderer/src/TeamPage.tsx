import { useId, useState } from 'react'
import type { TeamMember } from '../../shared/types'
import { Avatar, IconButton, MoreMenu, type ConfirmOptions } from './components'
import { errorMessage } from './errors'
import type { Library } from './hooks'
import { Icon } from './icons'

type Confirm = (options: ConfirmOptions) => Promise<boolean>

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

function SelfRow({ name }: { name: string }): React.JSX.Element {
  const [value, setValue] = useState(name)
  const { busy, error, run } = useAction()
  const inputId = useId()
  const changed = value.trim() !== name && value.trim().length > 0

  return (
    <li className="person">
      <Avatar name={value || name} kind="eu" size={40} />
      <form
        className="person-text"
        onSubmit={(event) => {
          event.preventDefault()
          if (changed) run(() => window.api.setSelfName(value.trim()))
        }}
      >
        <label htmlFor={inputId} className="person-note">
          Seu nome nas transcrições
        </label>
        <div className="inline-form">
          <input
            id={inputId}
            className="plain-input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={60}
          />
          {changed && (
            <button type="submit" className="tinted" disabled={busy}>
              Salvar
            </button>
          )}
        </div>
        {error && <p className="error">{error}</p>}
      </form>
    </li>
  )
}

function MemberRow({
  member,
  confirm
}: {
  member: TeamMember
  confirm: Confirm
}): React.JSX.Element {
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(member.name)
  const { busy, error, run } = useAction()
  const hasVoice = member.voiceSamples > 0

  const remove = (): void => {
    void confirm({
      title: `Remover ${member.name} da equipe?`,
      message:
        'A voz guardada também é apagada. As reuniões antigas continuam, com a voz sem nome.',
      confirmLabel: 'Remover',
      danger: true
    }).then((yes) => yes && run(() => window.api.removeTeamMember(member.id)))
  }

  const forget = (): void => {
    void confirm({
      title: `Apagar a voz de ${member.name}?`,
      message: 'O app deixa de reconhecer essa pessoa até você nomeá-la de novo numa reunião.',
      confirmLabel: 'Apagar a voz',
      danger: true
    }).then((yes) => yes && run(() => window.api.forgetTeamVoice(member.id)))
  }

  if (renaming) {
    return (
      <li className="person">
        <Avatar name={name || member.name} size={40} />
        <form
          className="row-rename"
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
            onKeyDown={(event) => {
              if (event.key === 'Escape') setRenaming(false)
            }}
          />
          <button type="submit" className="tinted" disabled={busy || !name.trim()}>
            Salvar
          </button>
          <IconButton icon="close" label="Cancelar" onClick={() => setRenaming(false)} />
        </form>
        {error && <p className="error person-error">{error}</p>}
      </li>
    )
  }

  return (
    <li className="person">
      <Avatar name={member.name} size={40} />
      <div className="person-text">
        <span className="person-name">{member.name}</span>
        <span className={hasVoice ? 'person-note ok' : 'person-note attention-text'}>
          {hasVoice ? (
            <>
              <Icon name="check" size={14} /> Reconhecida pela voz
            </>
          ) : (
            'Sem voz ainda: nomeie esta pessoa numa reunião'
          )}
        </span>
      </div>
      <div className="row-actions always">
        <IconButton
          icon="pencil"
          label={`Renomear ${member.name}`}
          onClick={() => setRenaming(true)}
        />
        <IconButton icon="trash" label={`Remover ${member.name}`} onClick={remove} danger />
      </div>
      {hasVoice ? (
        <MoreMenu
          label={`Mais ações para ${member.name}`}
          items={[
            { label: 'Apagar a voz guardada', icon: 'voice', onSelect: forget, danger: true }
          ]}
        />
      ) : (
        <span className="icon-spacer" aria-hidden="true" />
      )}
      {error && <p className="error person-error">{error}</p>}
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
      className="card add-member"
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
      <label htmlFor={nameId} className="card-label">
        Adicionar pessoa
      </label>
      <div className="inline-form">
        <input
          id={nameId}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nome"
          maxLength={60}
        />
        <button type="submit" className="tinted" disabled={busy || !name.trim() || !consent}>
          <Icon name="plus" size={16} />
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

export function TeamPage({
  library,
  confirm
}: {
  library: Library
  confirm: Confirm
}): React.JSX.Element {
  const team = library.team

  return (
    <div className="page">
      <header className="page-header">
        <h1>Equipe</h1>
        {team && <span className="page-count">{team.members.length}</span>}
        <details className="info">
          <summary aria-label="Como funciona o reconhecimento de voz">
            <Icon name="info" />
          </summary>
          <div className="info-body">
            <p>
              Nomeie uma voz numa reunião e o app passa a reconhecer essa pessoa nas próximas, e
              também nas reuniões antigas em que ela aparece sem nome.
            </p>
            <p>
              As vozes ficam só neste computador, na pasta de dados do app. Apagar a voz ou remover
              a pessoa apaga as amostras.
            </p>
          </div>
        </details>
      </header>

      {!team && <p className="muted">Carregando…</p>}

      {team && (
        <>
          <section className="group">
            <h2 className="group-title">Você</h2>
            <ul className="list">
              <SelfRow key={team.selfName} name={team.selfName} />
            </ul>
          </section>

          <section className="group">
            <h2 className="group-title">Pessoas</h2>
            {team.members.length === 0 ? (
              <div className="empty-state">
                <Icon name="team" size={36} />
                <strong>Ninguém na equipe ainda</strong>
                <span className="muted">Adicione abaixo ou dê nome a uma voz numa reunião.</span>
              </div>
            ) : (
              <ul className="list">
                {team.members.map((member) => (
                  <MemberRow
                    key={`${member.id}-${member.name}`}
                    member={member}
                    confirm={confirm}
                  />
                ))}
              </ul>
            )}
          </section>

          <AddMember />
        </>
      )}
    </div>
  )
}
