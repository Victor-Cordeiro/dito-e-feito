import {
  endOfDay,
  filterStart,
  formatShortDay,
  fromInputDate,
  meetingDate,
  startOfMonth
} from './format'

export type DateFilterValue =
  { kind: 'todas' | 'hoje' | '7d' | '30d' | 'mes' } | { kind: 'periodo'; from: string; to: string }

export const DATE_PRESETS: { kind: 'todas' | 'hoje' | '7d' | '30d' | 'mes'; label: string }[] = [
  { kind: 'todas', label: 'Qualquer data' },
  { kind: 'hoje', label: 'Hoje' },
  { kind: '7d', label: 'Últimos 7 dias' },
  { kind: '30d', label: 'Últimos 30 dias' },
  { kind: 'mes', label: 'Este mês' }
]

export function dateFilterLabel(value: DateFilterValue): string {
  if (value.kind !== 'periodo') return DATE_PRESETS.find((p) => p.kind === value.kind)!.label
  const from = fromInputDate(value.from)
  const to = fromInputDate(value.to)
  if (from && to) return `${formatShortDay(from)} – ${formatShortDay(to)}`
  if (from) return `Desde ${formatShortDay(from)}`
  if (to) return `Até ${formatShortDay(to)}`
  return 'Qualquer data'
}

/** Se a reunião (pelo id, que é a data) cai no filtro. */
export function matchesDate(id: string, value: DateFilterValue, now = new Date()): boolean {
  const date = meetingDate(id)
  switch (value.kind) {
    case 'todas':
      return true
    case 'hoje':
      return date >= filterStart(1, now)
    case '7d':
      return date >= filterStart(7, now)
    case '30d':
      return date >= filterStart(30, now)
    case 'mes':
      return date >= startOfMonth(now)
    case 'periodo': {
      const from = fromInputDate(value.from)
      const to = fromInputDate(value.to)
      return (!from || date >= from) && (!to || date <= endOfDay(to))
    }
  }
}
