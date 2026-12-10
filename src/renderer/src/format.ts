/** 75 → "01:15"; 3725 → "1:02:05". */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.floor(totalSeconds)
  const pad = (n: number): string => String(n).padStart(2, '0')
  const hours = Math.floor(seconds / 3600)
  const rest = `${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`
  return hours > 0 ? `${hours}:${rest}` : rest
}

/** 75 → "1 min"; 3725 → "1 h 2 min"; 20 → "20 s". */
export function formatSpoken(totalSeconds: number): string {
  const seconds = Math.round(totalSeconds)
  if (seconds < 60) return `${seconds} s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}

export function formatMegabytes(bytes: number): string {
  return `${Math.round(bytes / 1_000_000)} MB`
}

/** "Ana, Bruno e Eu" */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`
}

const PERSON_COLORS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']

/**
 * Cor de uma pessoa, pelo nome: a mesma pessoa tem a mesma cor em todas as reuniões. Vozes sem
 * nome ficam em cinza; você fica na cor de destaque.
 */
export function personColor(name: string, kind?: 'eu' | 'desconhecido'): string {
  if (kind === 'eu') return 'eu'
  if (kind === 'desconhecido') return 'c0'
  let hash = 0
  for (const char of name.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return PERSON_COLORS[hash % PERSON_COLORS.length]
}

/** "Ana Souza" → "AS"; "Pessoa 2" → "P2"; "Eu" → "EU". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const dayFormat = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
})
const dayYearFormat = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
})
const shortDayFormat = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

/** O id de uma reunião é a data e a hora em que a gravação começou (2026-11-12_15-30-05). */
export function meetingDate(id: string): Date {
  const [date, time] = id.split('_')
  return new Date(`${date}T${time.replaceAll('-', ':')}`)
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

const DAY_MS = 86_400_000

/** Dias inteiros entre o dia da reunião e hoje (0 = hoje). */
function daysAgo(date: Date, now: Date): number {
  return Math.round((startOfDay(now).getTime() - startOfDay(date).getTime()) / DAY_MS)
}

/** "16:42" */
export function formatTime(id: string): string {
  return timeFormat.format(meetingDate(id))
}

/** "Hoje", "Ontem", "segunda-feira, 7 de dezembro" (com o ano se não for o atual). */
export function formatDay(id: string, now = new Date()): string {
  const date = meetingDate(id)
  const ago = daysAgo(date, now)
  if (ago === 0) return 'Hoje'
  if (ago === 1) return 'Ontem'
  const text = (date.getFullYear() === now.getFullYear() ? dayFormat : dayYearFormat).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const compactDayFormat = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short'
})

/** "Hoje", "Ontem" ou "seg., 7 de dez.". */
export function formatDayCompact(id: string, now = new Date()): string {
  const date = meetingDate(id)
  const ago = daysAgo(date, now)
  if (ago === 0) return 'Hoje'
  if (ago === 1) return 'Ontem'
  return compactDayFormat.format(date)
}

/** "9 de dez." */
export function formatShortDay(date: Date): string {
  return shortDayFormat.format(date)
}

/** Nome mostrado para uma reunião sem nome: "Reunião das 16:42". */
export function untitledName(id: string): string {
  return `Reunião das ${formatTime(id)}`
}

/** Grupo da lista: "Hoje", "Ontem", "Últimos 7 dias" ou o mês ("Novembro de 2026"). */
export function meetingGroup(id: string, now = new Date()): string {
  const date = meetingDate(id)
  const ago = daysAgo(date, now)
  if (ago <= 0) return 'Hoje'
  if (ago === 1) return 'Ontem'
  if (ago < 7) return 'Últimos 7 dias'
  const text = monthFormat.format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Primeiro dia de cada filtro de data, contando a partir de hoje. */
export function filterStart(days: number, now = new Date()): Date {
  return new Date(startOfDay(now).getTime() - (days - 1) * DAY_MS)
}

export function startOfMonth(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), 1)
}

/** "2026-12-09" a partir de uma data local, para os campos de data. */
export function toInputDate(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** "2026-12-09" → data local no começo do dia. */
export function fromInputDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

/** Minúsculas e sem acento, mantendo o tamanho do texto (igual à busca do processo principal). */
export function foldText(text: string): string {
  return text
    .normalize('NFC')
    .split('')
    .map((char) => char.normalize('NFD').replace(/\p{M}/gu, '') || char)
    .join('')
    .toLowerCase()
}

/** Separa o texto em pedaços, marcando onde aparece o termo buscado (sem ligar para acento). */
export function highlightParts(text: string, query: string): { text: string; hit: boolean }[] {
  const needle = foldText(query.trim())
  if (!needle) return [{ text, hit: false }]
  const folded = foldText(text.normalize('NFC'))
  const source = text.normalize('NFC')
  const parts: { text: string; hit: boolean }[] = []
  let from = 0
  for (let index = folded.indexOf(needle); index >= 0; index = folded.indexOf(needle, from)) {
    if (index > from) parts.push({ text: source.slice(from, index), hit: false })
    parts.push({ text: source.slice(index, index + needle.length), hit: true })
    from = index + needle.length
  }
  if (from < source.length) parts.push({ text: source.slice(from), hit: false })
  return parts
}

export function endOfDay(date: Date): Date {
  return new Date(startOfDay(date).getTime() + DAY_MS - 1)
}
