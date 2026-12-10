import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { RecorderCommand } from '../../shared/types'
import { getRecorderHost } from './audio/recorder-host'
import { formatDuration } from './format'
import { Icon, type IconName } from './icons'
import { useWindowDrag } from './useWindowDrag'

function WidgetButton({
  icon,
  label,
  onClick,
  className = '',
  pressed,
  disabled
}: {
  icon: IconName
  label: string
  onClick: () => void
  className?: string
  pressed?: boolean
  disabled?: boolean
}): React.JSX.Element {
  return (
    <button
      className={`widget-button ${className}`}
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
    >
      <Icon name={icon} size={className.includes('widget-hide') ? 15 : 18} />
    </button>
  )
}

/**
 * Botão flutuante: fica sempre por cima das outras janelas e é quem de fato grava. Os comandos
 * vêm dos próprios botões ou de outra janela do app, pelo processo principal.
 */
function Widget(): React.JSX.Element {
  const host = getRecorderHost()
  const state = useSyncExternalStore(host.subscribe, host.getState)

  const run = (command: RecorderCommand) => (): void => host.handle(command)

  const { status, elapsedSeconds, error, micMuted, micSilent } = state
  const active = status === 'gravando' || status === 'pausado'
  const drag = useWindowDrag()
  const pill = useRef<HTMLDivElement>(null)

  // A janela tem a largura da pílula: mede a cada mudança de conteúdo e avisa o processo principal.
  useEffect(() => {
    const element = pill.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      // 4 px de folga de cada lado, como no CSS (.widget).
      window.api.resizeWidget(Math.ceil(element.getBoundingClientRect().width) + 8)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // A pílula inteira arrasta a janela, menos os botões. A alça à esquerda garante um lugar para
  // segurar em qualquer estado.
  return (
    <div
      ref={pill}
      className={`widget widget-${status}${drag.dragging ? ' dragging' : ''}`}
      title={error ?? undefined}
      {...drag.handlers}
    >
      <span className="widget-grip" title="Arraste para mover" aria-hidden="true">
        <Icon name="grip" size={16} />
      </span>
      {active || status === 'finalizando' ? (
        <>
          <span className="widget-status" role="status">
            <span className="recording-dot" aria-hidden="true" />
            <span className="widget-time">{formatDuration(elapsedSeconds)}</span>
            {status === 'pausado' && <span className="widget-note">pausado</span>}
            {status === 'finalizando' && <span className="widget-note">salvando</span>}
            {status === 'gravando' && micSilent && (
              <span
                className="widget-note widget-warning"
                role="alert"
                title="O microfone parou de mandar som. O app está tentando reconectar."
              >
                sem som
              </span>
            )}
          </span>
          {active && (
            <WidgetButton
              icon={micMuted ? 'micOff' : 'mic'}
              label={micMuted ? 'Ligar o meu microfone' : 'Mutar o meu microfone'}
              className={micMuted ? 'widget-muted' : ''}
              pressed={micMuted}
              onClick={run(micMuted ? 'desmutar' : 'mutar')}
            />
          )}
          {status === 'gravando' && (
            <WidgetButton icon="pause" label="Pausar gravação" onClick={run('pausar')} />
          )}
          {status === 'pausado' && (
            <WidgetButton icon="play" label="Retomar gravação" onClick={run('retomar')} />
          )}
          <WidgetButton
            icon="stop"
            label="Parar e salvar a gravação"
            className="widget-stop"
            onClick={run('parar')}
            disabled={status === 'finalizando'}
          />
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
      <WidgetButton
        icon="open"
        label="Abrir o Dito e Feito"
        onClick={() => window.api.openMainWindow()}
      />
      <WidgetButton
        icon="close"
        label={
          active
            ? 'Esconder (a gravação continua; volta pelo ícone ao lado do relógio)'
            : 'Esconder (volta pelo ícone ao lado do relógio)'
        }
        className="widget-hide"
        onClick={() => void window.api.setWidgetVisible(false)}
      />
    </div>
  )
}

export default Widget
