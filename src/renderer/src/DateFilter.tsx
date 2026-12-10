import { useEffect, useRef, useState } from 'react'
import { DATE_PRESETS, dateFilterLabel, type DateFilterValue } from './dateRanges'
import { toInputDate } from './format'
import { Icon } from './icons'

/** Botão "Qualquer data ▾" que abre os períodos prontos e um período escolhido à mão. */
export function DateFilter({
  value,
  onChange
}: {
  value: DateFilterValue
  onChange: (value: DateFilterValue) => void
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [from, setFrom] = useState(value.kind === 'periodo' ? value.from : '')
  const [to, setTo] = useState(value.kind === 'periodo' ? value.to : toInputDate(new Date()))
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

  const active = value.kind !== 'todas'

  return (
    <div className="menu date-filter" ref={root}>
      <button
        type="button"
        className={active ? 'filter-button active' : 'filter-button'}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="calendar" size={17} />
        <span>{dateFilterLabel(value)}</span>
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <div className="menu-list date-panel" role="dialog" aria-label="Filtrar por data">
          {DATE_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.kind}
              className="menu-item"
              aria-pressed={value.kind === preset.kind}
              onClick={() => {
                onChange({ kind: preset.kind })
                setOpen(false)
              }}
            >
              <span className="check-slot">
                {value.kind === preset.kind && <Icon name="check" size={16} />}
              </span>
              {preset.label}
            </button>
          ))}
          <form
            className="date-range"
            onSubmit={(event) => {
              event.preventDefault()
              onChange({ kind: 'periodo', from, to })
              setOpen(false)
            }}
          >
            <span className="date-range-title">Período</span>
            <label>
              De
              <input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              Até
              <input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
            <button type="submit" className="tinted" disabled={!from && !to}>
              Aplicar
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
