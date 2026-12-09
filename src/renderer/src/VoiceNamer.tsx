import { useId, useState } from 'react'
import type { MeetingSpeaker, SpeakerAssignment, TeamMember } from '../../shared/types'
import { errorMessage } from './errors'

type Mode = 'escolher' | 'novo-membro' | 'nome'

const NEW_MEMBER = '__novo'
const OTHER_NAME = '__nome'
const UNKNOWN = '__desconhecido'

/**
 * Escolhe quem é uma voz da reunião: alguém da equipe (a voz é guardada e reconhecida nas
 * próximas reuniões), uma pessoa nova da equipe, ou só um nome, sem guardar a voz.
 */
export function VoiceNamer({
  meetingId,
  speaker,
  members
}: {
  meetingId: string
  speaker: MeetingSpeaker
  members: TeamMember[]
}): React.JSX.Element {
  const [mode, setMode] = useState<Mode>('escolher')
  const [name, setName] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const nameId = useId()
  const consentId = useId()

  const assign = (assignment: SpeakerAssignment): void => {
    setBusy(true)
    setError(null)
    window.api.assignSpeaker(meetingId, speaker.key, assignment).then(
      () => {
        setBusy(false)
        setMode('escolher')
        setName('')
        setConsent(false)
      },
      (e: unknown) => {
        setBusy(false)
        setError(errorMessage(e))
      }
    )
  }

  const onChoose = (value: string): void => {
    setError(null)
    if (value === NEW_MEMBER) setMode('novo-membro')
    else if (value === OTHER_NAME) setMode('nome')
    else if (value === UNKNOWN) assign({ type: 'desconhecido' })
    else if (value) assign({ type: 'membro', personId: value })
  }

  const unknown = speaker.kind === 'desconhecido'

  if (mode !== 'escolher') {
    const isMember = mode === 'novo-membro'
    const ready = name.trim().length > 0 && (!isMember || consent)
    return (
      <form
        className="namer-form"
        onSubmit={(event) => {
          event.preventDefault()
          if (!ready) return
          assign(
            isMember
              ? { type: 'novo-membro', name: name.trim(), consent: true }
              : { type: 'nome', name: name.trim() }
          )
        }}
      >
        <label htmlFor={nameId} className="sr-only">
          Nome
        </label>
        <input
          id={nameId}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={isMember ? 'Nome da pessoa da equipe' : 'Nome (a voz não é guardada)'}
          maxLength={60}
          autoFocus
        />
        {isMember && (
          <label htmlFor={consentId} className="consent">
            <input
              id={consentId}
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
            />
            Essa pessoa concordou em ter a voz guardada neste computador
          </label>
        )}
        <div className="actions">
          <button type="submit" className="accent" disabled={!ready || busy}>
            Salvar
          </button>
          <button type="button" onClick={() => setMode('escolher')} disabled={busy}>
            Cancelar
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>
    )
  }

  return (
    <div className="namer">
      <select
        value=""
        onChange={(event) => onChoose(event.target.value)}
        disabled={busy}
        aria-label={`Quem é ${speaker.label}?`}
        className={unknown ? 'namer-select attention' : 'namer-select'}
      >
        <option value="" disabled>
          {unknown ? 'Quem é?' : 'Trocar'}
        </option>
        {members.length > 0 && (
          <optgroup label="Equipe">
            {members
              .filter((m) => m.id !== speaker.personId)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
          </optgroup>
        )}
        <option value={NEW_MEMBER}>Nova pessoa da equipe…</option>
        <option value={OTHER_NAME}>Outra pessoa, sem guardar a voz…</option>
        {!unknown && <option value={UNKNOWN}>Não sei quem é</option>}
      </select>
      {error && <p className="error">{error}</p>}
    </div>
  )
}
