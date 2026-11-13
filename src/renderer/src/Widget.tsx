import { useSyncExternalStore } from 'react'
import type { RecorderCommand } from '../../shared/types'
import { getRecorderHost } from './audio/recorder-host'
import { formatDuration } from './format'

function Icon({ path }: { path: string }): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d={path} fill="currentColor" />
    </svg>
  )
}

const ICONS = {
  pausar: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  retomar: 'M8 5v14l11-7z',
  parar: 'M6.5 6.5h11v11h-11z',
  abrir: 'M5 5h6v2H7v10h10v-4h2v6H5zM14 5h5v5h-2V8.4l-5.3 5.3-1.4-1.4L15.6 7H14z'
}

/**
 * Botão flutuante: fica sempre por cima das outras janelas e é quem de fato grava. Os comandos
 * vêm dos próprios botões ou de outra janela do app, pelo processo principal.
 */
function Widget(): React.JSX.Element {
  const host = getRecorderHost()
  const state = useSyncExternalStore(host.subscribe, host.getState)

  const run = (command: RecorderCommand) => () => host.handle(command)

  const { status, elapsedSeconds, error } = state
  const active = status === 'gravando' || status === 'pausado'

  return (
    <div className={`widget widget-${status}`} title={error ?? undefined}>
      {active || status === 'finalizando' ? (
        <>
          <span className="widget-status" role="status">
            <span className="recording-dot" aria-hidden="true" />
            <span className="widget-time">{formatDuration(elapsedSeconds)}</span>
            {status === 'pausado' && <span className="widget-note">pausado</span>}
            {status === 'finalizando' && <span className="widget-note">salvando</span>}
          </span>
          {status === 'gravando' && (
            <button className="widget-button" onClick={run('pausar')} title="Pausar gravação">
              <Icon path={ICONS.pausar} />
            </button>
          )}
          {status === 'pausado' && (
            <button className="widget-button" onClick={run('retomar')} title="Retomar gravação">
              <Icon path={ICONS.retomar} />
            </button>
          )}
          <button
            className="widget-button widget-stop"
            onClick={run('parar')}
            disabled={status === 'finalizando'}
            title="Parar e salvar a gravação"
          >
            <Icon path={ICONS.parar} />
          </button>
        </>
      ) : (
        <button
          className="widget-record"
          onClick={run('iniciar')}
          disabled={status === 'iniciando'}
          title={error ? `Não foi possível gravar: ${error}` : 'Iniciar gravação'}
        >
          <span
            className={error ? 'widget-dot widget-dot-error' : 'widget-dot'}
            aria-hidden="true"
          />
          {status === 'iniciando' ? 'Iniciando…' : error ? 'Tentar de novo' : 'Gravar'}
        </button>
      )}
      <button
        className="widget-button"
        onClick={() => window.api.openMainWindow()}
        title="Abrir o Dito e Feito"
      >
        <Icon path={ICONS.abrir} />
      </button>
    </div>
  )
}

export default Widget
