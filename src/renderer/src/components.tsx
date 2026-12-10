import { useEffect, useRef, useState } from 'react'
import { initials, personColor } from './format'
import { Icon, type IconName } from './icons'

export function ProgressBar({
  fraction,
  label
}: {
  fraction: number
  label: string
}): React.JSX.Element {
  const percent = Math.round(Math.max(0, Math.min(1, fraction)) * 100)
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div className="progress-fill" style={{ width: `${percent}%` }} />
    </div>
  )
}

/** Botão só com ícone. O nome aparece ao passar o mouse e é lido pelo leitor de tela. */
export function IconButton({
  icon,
  label,
  onClick,
  danger,
  busy,
  disabled,
  className = ''
}: {
  icon: IconName
  label: string
  onClick: () => void
  danger?: boolean
  busy?: boolean
  disabled?: boolean
  className?: string
}): React.JSX.Element {
  return (
    <button
      type="button"
      className={`icon-button${danger ? ' danger-icon' : ''}${busy ? ' busy' : ''} ${className}`}
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
      aria-label={label}
      title={label}
      disabled={disabled || busy}
    >
      {busy ? <span className="spinner" aria-hidden="true" /> : <Icon name={icon} />}
    </button>
  )
}

/** Círculo com as iniciais da pessoa, na cor dela. */
export function Avatar({
  name,
  kind,
  size = 32
}: {
  name: string
  kind?: 'eu' | 'desconhecido'
  size?: number
}): React.JSX.Element {
  return (
    <span
      className={`avatar bg-${personColor(name, kind)}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      aria-hidden="true"
    >
      {kind === 'desconhecido' ? '?' : initials(name)}
    </span>
  )
}

export interface MenuItem {
  label: string
  icon?: IconName
  onSelect: () => void
  danger?: boolean
}

/** Botão "⋯" que abre uma lista de ações secundárias. Fecha com clique fora ou Esc. */
export function MoreMenu({
  label,
  items,
  className = ''
}: {
  label: string
  items: MenuItem[]
  className?: string
}): React.JSX.Element | null {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent): void => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (items.length === 0) return null

  return (
    <div className={`menu ${className}`} ref={root} onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        className="icon-button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="more" />
      </button>
      {open && (
        <div className="menu-list" role="menu">
          {items.map((item) => (
            <button
              type="button"
              key={item.label}
              role="menuitem"
              className={item.danger ? 'menu-item danger-text' : 'menu-item'}
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
            >
              {item.icon && <Icon name={item.icon} />}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export interface ConfirmOptions {
  title: string
  message: string
  confirmLabel: string
  danger?: boolean
}

/** Pergunta de confirmação no estilo do app, no lugar da caixa cinza do Windows. */
export function ConfirmDialog({
  options,
  onAnswer
}: {
  options: ConfirmOptions
  onAnswer: (confirmed: boolean) => void
}): React.JSX.Element {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onAnswer(false)
      }}
      onClick={(event) => {
        // Clique no fundo escurecido fecha, como em qualquer folha do sistema.
        if (event.target === dialog.current) onAnswer(false)
      }}
    >
      <div className="dialog-body">
        <h2 id="dialog-title">{options.title}</h2>
        <p>{options.message}</p>
        <div className="dialog-actions">
          <button type="button" onClick={() => onAnswer(false)}>
            Cancelar
          </button>
          <button
            type="button"
            className={options.danger ? 'danger' : 'primary'}
            onClick={() => onAnswer(true)}
            autoFocus
          >
            {options.confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}
