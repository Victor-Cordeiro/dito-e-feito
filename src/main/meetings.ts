import { stat, writeFile } from 'fs/promises'
import { join } from 'path'
import type { MeetingFile, TrackName, TranscriptSegment } from '../shared/types'
import { getMeetingsDir } from './storage'

/** Enquanto não há separação por voz, cada trilha é um falante. */
const SPEAKERS: Record<TrackName, string> = {
  microfone: 'Eu',
  sistema: 'Outros'
}

export interface MeetingInput {
  /** O mesmo id da gravação, no formato AAAA-MM-DD_HH-MM-SS. */
  id: string
  durationSeconds: number
  engine: string
  segments: TranscriptSegment[]
}

function formatClock(totalSeconds: number): string {
  const seconds = Math.floor(totalSeconds)
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`
}

/** Converte o id da gravação em data ISO local (2026-11-12_15-30-05 → 2026-11-12T15:30:05). */
function idToIsoDate(id: string): string {
  const [date, time] = id.split('_')
  return `${date}T${time.replaceAll('-', ':')}`
}

export function meetingFileName(id: string): string {
  return `${id}.md`
}

export function renderMeeting(meeting: MeetingInput): string {
  const isoDate = idToIsoDate(meeting.id)
  const title = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(isoDate)
  )
  const speakers = [...new Set(meeting.segments.map((segment) => SPEAKERS[segment.track]))]

  const frontmatter = [
    '---',
    `id: ${meeting.id}`,
    `data: ${isoDate}`,
    `duracao: "${formatClock(meeting.durationSeconds)}"`,
    `falantes: [${speakers.join(', ')}]`,
    `motor: ${meeting.engine}`,
    '---'
  ]

  const lines = meeting.segments.map(
    (segment) => `**[${formatClock(segment.start)}] ${SPEAKERS[segment.track]}:** ${segment.text}`
  )

  const body =
    lines.length > 0 ? lines.join('\n\n') : '_Nenhuma fala foi reconhecida nesta gravação._'

  return [...frontmatter, '', `# Reunião de ${title}`, '', '## Transcrição', '', body, ''].join(
    '\n'
  )
}

export async function writeMeeting(meeting: MeetingInput): Promise<MeetingFile> {
  const fileName = meetingFileName(meeting.id)
  const path = join(getMeetingsDir(), fileName)
  await writeFile(path, renderMeeting(meeting), 'utf8')
  const info = await stat(path)
  return { fileName, path, modifiedAt: info.mtime.toISOString() }
}
