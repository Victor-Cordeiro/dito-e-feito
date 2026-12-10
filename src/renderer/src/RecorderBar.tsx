import { useState } from 'react'
import type { RecorderCommand, TrackName } from '../../shared/types'
import { errorMessage } from './errors'
import { formatDuration } from './format'
import { useRecorderState } from './hooks'
import { Icon } from './icons'

/** Converte o nível RMS (0 a 1) em largura de barra, usando a faixa de -60 dB a 0 dB. */
function levelToPercent(level: number): number {
  if (level <= 0) return 0
  const decibels = 20 * Math.log10(level)
  return Math.max(0, Math.min(100, ((decibels + 60) / 60) * 100))
}

const METER_LABELS: Record<TrackName, string> = {
  microfone: 'Você',
  sistema: 'Outros'
}

/** Controles de gravação do topo. Fazem o mesmo que o botão flutuante. */
export function RecorderBar(): React.JSX.Element {
  const { status, elapsedSeconds, levels, micMuted, micSilent, error } = useRecorderState()
  const [commandError, setCommandError] = useState<string | null>(null)

  const send = (command: RecorderCommand) => (): void => {
    setCommandError(null)
    window.api.sendRecorderCommand(command).catch((e) => setCommandError(errorMessage(e)))
  }

  const active = status === 'gravando' || status === 'pausado'
  const shownError = commandError ?? error

  if (!active && status !== 'finalizando') {
    return (
      <div className="recorder">
        {shownError && (
          <span className="recorder-error" role="alert" title={shownError}>
            Não foi possível gravar
          </span>
        )}
        <button
          className="primary record-button"
          onClick={send('iniciar')}
          disabled={status === 'iniciando'}
          title="Avise os participantes antes de gravar"
        >
          <span className="record-dot" aria-hidden="true" />
          {status === 'iniciando' ? 'Iniciando…' : 'Gravar'}
        </button>
      </div>
    )
  }

  return (
    <div className={`recorder recorder-${status}`}>
      <span className="recorder-time" role="status">
        <span className="recording-dot" aria-hidden="true" />
        {formatDuration(elapsedSeconds)}
        {status === 'pausado' && <span className="recorder-note">pausado</span>}
        {status === 'finalizando' && <span className="recorder-note">salvando</span>}
        {status === 'gravando' && micSilent && (
          <span
            className="recorder-note recorder-warning"
            role="alert"
            title="O microfone parou de mandar som. O app está tentando reconectar; confira o fone ou o microfone padrão do Windows."
          >
            microfone sem som
          </span>
        )}
      </span>
      {status === 'gravando' && (
        <span className="meters" aria-hidden="true">
          {(Object.keys(METER_LABELS) as TrackName[]).map((track) => (
            <span className="meter" key={track} title={METER_LABELS[track]}>
              <span
                className="meter-fill"
                style={{
                  width: `${track === 'microfone' && micMuted ? 0 : levelToPercent(levels[track])}%`
                }}
              />
            </span>
          ))}
        </span>
      )}
      {active && (
        <>
          <button
            className={micMuted ? 'icon-button muted' : 'icon-button'}
            onClick={send(micMuted ? 'desmutar' : 'mutar')}
            aria-pressed={micMuted}
            aria-label={micMuted ? 'Ligar o meu microfone' : 'Mutar o meu microfone'}
            title={micMuted ? 'Ligar o meu microfone' : 'Mutar o meu microfone'}
          >
            <Icon name={micMuted ? 'micOff' : 'mic'} />
          </button>
          <button
            className="icon-button"
            onClick={send(status === 'pausado' ? 'retomar' : 'pausar')}
            aria-label={status === 'pausado' ? 'Retomar gravação' : 'Pausar gravação'}
            title={status === 'pausado' ? 'Retomar gravação' : 'Pausar gravação'}
          >
            <Icon name={status === 'pausado' ? 'play' : 'pause'} />
          </button>
        </>
      )}
      <button className="danger" onClick={send('parar')} disabled={status === 'finalizando'}>
        <Icon name="stop" />
        Parar
      </button>
    </div>
  )
}
