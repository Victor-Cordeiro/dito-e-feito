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

/** Classe de cor de cada voz (`c1`…`c6`), para a transcrição ficar fácil de seguir. */
const SPEAKER_COLORS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']

export function speakerColor(key: string): string {
  if (key === 'eu') return 'eu'
  if (key === 'outros') return 'c0'
  const n = Number(key.replace(/\D/g, '')) || 1
  return SPEAKER_COLORS[(n - 1) % SPEAKER_COLORS.length]
}

export function formatMegabytes(bytes: number): string {
  return `${Math.round(bytes / 1_000_000)} MB`
}

const dayFormat = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short'
})
const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const longFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeStyle: 'short' })

/** O id de uma reunião é a data e a hora em que a gravação começou (2026-11-12_15-30-05). */
export function meetingDate(id: string): Date {
  const [date, time] = id.split('_')
  return new Date(`${date}T${time.replaceAll('-', ':')}`)
}

/** "ter., 9 de dez. · 14:53" */
export function formatMeetingShort(id: string): string {
  const date = meetingDate(id)
  return `${dayFormat.format(date)} · ${timeFormat.format(date)}`
}

/** "terça-feira, 9 de dezembro de 2026 às 14:53" */
export function formatMeetingLong(id: string): string {
  return longFormat.format(meetingDate(id))
}
