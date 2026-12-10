// Reuniões: os dados de cada uma (falas e vozes, em %APPDATA%) e a transcrição legível (.txt em
// Documentos). O .txt é sempre gerado de novo a partir dos dados, então nomear uma voz ou
// renomear alguém da equipe atualiza o arquivo.
import { shell } from 'electron'
import { readdir, readFile, rename, stat, writeFile } from 'fs/promises'
import { join } from 'path'
import type {
  MeetingDetail,
  MeetingMatch,
  MeetingSpeaker,
  MeetingSummary,
  SpeakerAssignment,
  TeamState,
  TranscriptSegment
} from '../shared/types'
import { listRecordings, recordingDir, type RecordingEntry } from './recording'
import {
  assertMeetingId,
  getMeetingDataDir,
  getMeetingsDir,
  getTitlesPath,
  isMeetingId
} from './storage'
import { addMember, addVoiceprint, getTeamState } from './team'
import { generateTitle } from './titles'
import type { FoundSpeaker } from './transcription/speakers'
import { findPerson, type Voiceprint } from './voiceprints'

interface StoredSpeaker {
  key: string
  seconds: number
  voiceprint: Voiceprint | null
  /** Pessoa da equipe, reconhecida pela voz ou escolhida pelo usuário. */
  personId: string | null
  /** Verdadeiro quando foi o app que reconheceu a pessoa. */
  recognized: boolean
  /** Nome dado à mão, sem guardar a voz (um cliente, por exemplo). */
  name: string | null
}

interface StoredMeeting {
  version: 1
  id: string
  durationSeconds: number
  engine: string
  speakers: StoredSpeaker[]
  segments: TranscriptSegment[]
}

export interface MeetingInput {
  id: string
  durationSeconds: number
  engine: string
  segments: TranscriptSegment[]
  speakers: FoundSpeaker[]
}

const MAX_NAME = 60
const MAX_TITLE = 80

/**
 * Nome de cada reunião, num arquivo só (`titulos.json`), para valer também nas reuniões antigas
 * em .md e nas ainda não transcritas. `origem` diz se foi o usuário ou o Claude que deu o nome:
 * o nome gerado sozinho nunca substitui um nome dado à mão.
 */
interface StoredTitle {
  title: string
  origem: 'manual' | 'claude'
}

let titlesCache: Record<string, StoredTitle> | null = null

async function loadTitles(): Promise<Record<string, StoredTitle>> {
  if (titlesCache) return titlesCache
  try {
    titlesCache = JSON.parse(await readFile(getTitlesPath(), 'utf8')) as Record<string, StoredTitle>
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    titlesCache = {}
  }
  return titlesCache
}

async function saveTitle(id: string, title: StoredTitle | null): Promise<void> {
  const titles = await loadTitles()
  if (title) titles[id] = title
  else delete titles[id]
  const path = getTitlesPath()
  await writeFile(`${path}.tmp`, JSON.stringify(titles, null, 2), 'utf8')
  await rename(`${path}.tmp`, path)
}

function dataPath(id: string): string {
  return join(getMeetingDataDir(), `${assertMeetingId(id)}.json`)
}

function textPath(id: string): string {
  return join(getMeetingsDir(), `${assertMeetingId(id)}.txt`)
}

async function exists(path: string): Promise<boolean> {
  return stat(path).then(
    (info) => info.isFile(),
    () => false
  )
}

async function loadStored(id: string): Promise<StoredMeeting | null> {
  try {
    return JSON.parse(await readFile(dataPath(id), 'utf8')) as StoredMeeting
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}

async function listStoredIds(): Promise<string[]> {
  const entries = await readdir(getMeetingDataDir())
  return entries
    .filter((n) => n.endsWith('.json'))
    .map((n) => n.slice(0, -5))
    .filter(isMeetingId)
}

/** Nome e tipo de cada voz, conforme a equipe atual. */
function resolveSpeakers(meeting: StoredMeeting, team: TeamState): MeetingSpeaker[] {
  let unknown = 0
  return meeting.speakers.map((speaker): MeetingSpeaker => {
    const base = {
      key: speaker.key,
      personId: null,
      recognized: false,
      seconds: speaker.seconds,
      canSaveVoice: speaker.voiceprint !== null
    }
    if (speaker.key === 'eu') return { ...base, label: team.selfName, kind: 'eu' }
    if (speaker.key === 'outros') return { ...base, label: 'Outros', kind: 'desconhecido' }

    const member = speaker.personId ? team.members.find((m) => m.id === speaker.personId) : null
    if (member) {
      return {
        ...base,
        label: member.name,
        kind: 'equipe',
        personId: member.id,
        recognized: speaker.recognized
      }
    }
    if (speaker.name) return { ...base, label: speaker.name, kind: 'nomeado' }
    unknown++
    return { ...base, label: `Pessoa ${unknown}`, kind: 'desconhecido' }
  })
}

function formatClock(totalSeconds: number): string {
  const seconds = Math.floor(totalSeconds)
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`
}

/** O id da gravação é a data e a hora do início (2026-11-12_15-30-05). */
function idToDate(id: string): Date {
  const [date, time] = id.split('_')
  return new Date(`${date}T${time.replaceAll('-', ':')}`)
}

function participantsOf(speakers: MeetingSpeaker[]): string[] {
  return [...new Set(speakers.map((s) => s.label))]
}

/** As falas como "Nome: texto", na ordem em que aconteceram. */
function spokenLines(meeting: StoredMeeting, speakers: MeetingSpeaker[]): string[] {
  const labels = new Map(speakers.map((s) => [s.key, s.label]))
  return meeting.segments.map(
    (s) => `[${formatClock(s.start)}] ${labels.get(s.speaker) ?? s.speaker}: ${s.text}`
  )
}

/** A transcrição legível, em texto simples, com o nome da reunião no topo, se houver. */
function renderText(
  meeting: StoredMeeting,
  speakers: MeetingSpeaker[],
  title: string | null
): string {
  const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' }).format(
    idToDate(meeting.id)
  )
  const lines = spokenLines(meeting, speakers)
  return [
    ...(title ? [title, `Reunião de ${date}`] : [`Reunião de ${date}`]),
    `Duração: ${formatClock(meeting.durationSeconds)}`,
    `Participantes: ${participantsOf(speakers).join(', ') || 'ninguém falou'}`,
    '',
    ...(lines.length > 0
      ? lines.flatMap((line) => [line, ''])
      : ['Nenhuma fala foi reconhecida nesta gravação.', ''])
  ].join('\r\n')
}

/** Grava os dados e gera o .txt de novo, ambos por arquivo temporário e troca de nome. */
async function saveStored(meeting: StoredMeeting, team?: TeamState): Promise<void> {
  const speakers = resolveSpeakers(meeting, team ?? (await getTeamState()))
  const title = (await loadTitles())[meeting.id]?.title ?? null
  const json = dataPath(meeting.id)
  const text = textPath(meeting.id)
  await writeFile(`${json}.tmp`, JSON.stringify(meeting), 'utf8')
  await rename(`${json}.tmp`, json)
  await writeFile(`${text}.tmp`, renderText(meeting, speakers, title), 'utf8')
  await rename(`${text}.tmp`, text)
}

/** Salva uma reunião recém-transcrita. */
export async function writeMeeting(input: MeetingInput): Promise<void> {
  await saveStored({
    version: 1,
    id: input.id,
    durationSeconds: input.durationSeconds,
    engine: input.engine,
    segments: input.segments,
    speakers: input.speakers.map((s) => ({
      key: s.key,
      seconds: s.seconds,
      voiceprint: s.voiceprint,
      personId: s.personId,
      recognized: s.personId !== null,
      name: null
    }))
  })
}

/** Arquivo legível da reunião: o .txt, ou o .md das reuniões transcritas antes do .txt. */
async function transcriptFile(id: string): Promise<string | null> {
  if (await exists(textPath(id))) return `${id}.txt`
  if (await exists(join(getMeetingsDir(), `${id}.md`))) return `${id}.md`
  return null
}

async function summaryOf(
  id: string,
  recording: RecordingEntry | undefined,
  stored: StoredMeeting | null,
  team: TeamState
): Promise<MeetingSummary> {
  const speakers = stored ? resolveSpeakers(stored, team) : []
  return {
    id,
    title: (await loadTitles())[id]?.title ?? null,
    durationSeconds: recording?.durationSeconds ?? stored?.durationSeconds ?? null,
    hasRecording: recording !== undefined,
    fileName: await transcriptFile(id),
    participants: participantsOf(speakers),
    unknownVoices: speakers.filter((s) => s.kind === 'desconhecido' && s.canSaveVoice).length
  }
}

/** Todas as reuniões, gravadas ou transcritas, da mais recente para a mais antiga. */
export async function listMeetings(): Promise<MeetingSummary[]> {
  const [recordings, storedIds, files, team] = await Promise.all([
    listRecordings(),
    listStoredIds(),
    readdir(getMeetingsDir()),
    getTeamState()
  ])
  const fileIds = files.map((n) => n.replace(/\.(txt|md)$/i, '')).filter(isMeetingId)
  const byId = new Map(recordings.map((r) => [r.id, r]))
  const ids = [...new Set([...byId.keys(), ...storedIds, ...fileIds])].sort().reverse()

  return Promise.all(ids.map(async (id) => summaryOf(id, byId.get(id), await loadStored(id), team)))
}

export async function getMeeting(id: string): Promise<MeetingDetail> {
  assertMeetingId(id)
  const [recordings, stored, team] = await Promise.all([
    listRecordings(),
    loadStored(id),
    getTeamState()
  ])
  const summary = await summaryOf(
    id,
    recordings.find((r) => r.id === id),
    stored,
    team
  )
  const legacyText =
    !stored && summary.fileName
      ? await readFile(join(getMeetingsDir(), summary.fileName), 'utf8')
      : null
  return {
    ...summary,
    speakers: stored ? resolveSpeakers(stored, team) : [],
    segments: stored?.segments ?? [],
    legacyText
  }
}

/** Minúsculas e sem acento, para "reuniao" achar "Reunião". Mantém o tamanho do texto. */
function foldText(text: string): string {
  return text
    .normalize('NFC')
    .split('')
    .map((char) => char.normalize('NFD').replace(/\p{M}/gu, '') || char)
    .join('')
    .toLowerCase()
}

const SNIPPET_BEFORE = 50
const SNIPPET_AFTER = 110
const MIN_QUERY = 2

/** Trecho em volta da primeira ocorrência, com reticências onde o texto foi cortado. */
function snippetAround(text: string, index: number, length: number): string {
  const start = Math.max(0, index - SNIPPET_BEFORE)
  const end = Math.min(text.length, index + length + SNIPPET_AFTER)
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`
}

/**
 * Procura um assunto dentro do que foi dito em todas as reuniões. Devolve, para cada reunião que
 * menciona o termo, quantas falas o mencionam e o trecho da primeira.
 */
export async function searchMeetings(query: unknown): Promise<MeetingMatch[]> {
  const needle = typeof query === 'string' ? foldText(query.trim()) : ''
  if (needle.length < MIN_QUERY) return []

  const [storedIds, files] = await Promise.all([listStoredIds(), readdir(getMeetingsDir())])
  const stored = new Set(storedIds)
  const legacyIds = files
    .filter((n) => n.toLowerCase().endsWith('.md'))
    .map((n) => n.slice(0, -3))
    .filter((id) => isMeetingId(id) && !stored.has(id))

  const found = await Promise.all([
    ...storedIds.map(async (id): Promise<MeetingMatch | null> => {
      const meeting = await loadStored(id)
      let first: MeetingMatch | null = null
      let matches = 0
      for (const segment of meeting?.segments ?? []) {
        const index = foldText(segment.text).indexOf(needle)
        if (index < 0) continue
        matches++
        first ??= { id, snippet: snippetAround(segment.text, index, needle.length), matches: 0 }
      }
      return first && { ...first, matches }
    }),
    ...legacyIds.map(async (id): Promise<MeetingMatch | null> => {
      const text = await readFile(join(getMeetingsDir(), `${id}.md`), 'utf8')
      // Só as falas: sem o cabeçalho (id, motor), os títulos e a marcação `**[00:01:23] Eu:**`.
      const lines = text
        .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
        .split(/\r?\n/)
        .filter((line) => !line.startsWith('#'))
        .map((line) => line.replace(/^\*\*\[[\d:]+\][^*]*\*\*\s*/, '').trim())
      let first: MeetingMatch | null = null
      let matches = 0
      for (const line of lines) {
        const index = foldText(line).indexOf(needle)
        if (index < 0) continue
        matches++
        first ??= { id, snippet: snippetAround(line, index, needle.length), matches: 0 }
      }
      return first && { ...first, matches }
    })
  ])
  return found.filter((m): m is MeetingMatch => m !== null)
}

/** Gera o .txt de novo (se a reunião tiver dados) depois que o nome mudou. */
async function rerender(id: string): Promise<void> {
  const stored = await loadStored(id)
  if (stored) await saveStored(stored)
}

/** Dá um nome à reunião. Nome vazio volta a mostrar só a data. */
export async function renameMeeting(id: string, title: unknown): Promise<void> {
  assertMeetingId(id)
  const clean = typeof title === 'string' ? title.trim().replace(/\s+/g, ' ') : ''
  if (clean.length > MAX_TITLE) throw new Error(`O nome pode ter até ${MAX_TITLE} letras.`)
  await saveTitle(id, clean ? { title: clean, origem: 'manual' } : null)
  await rerender(id)
}

/** As falas da reunião para o Claude: dos dados, ou do texto das reuniões antigas. */
async function linesForTitle(id: string): Promise<string[]> {
  const stored = await loadStored(id)
  if (stored) return spokenLines(stored, resolveSpeakers(stored, await getTeamState()))
  const fileName = await transcriptFile(id)
  if (!fileName) return []
  const text = await readFile(join(getMeetingsDir(), fileName), 'utf8')
  return text
    .split(/\r?\n/)
    .filter((line) => /\[\d\d:\d\d:\d\d\]/.test(line))
    .map((line) => line.replace(/\*\*/g, ''))
}

/**
 * Pede ao Claude um nome pelo que foi falado. `seVazio` é o caso automático, depois de
 * transcrever: não substitui um nome que a reunião já tenha.
 */
export async function generateMeetingTitle(id: string, seVazio = false): Promise<void> {
  assertMeetingId(id)
  if (seVazio && (await loadTitles())[id]) return
  const title = await generateTitle(await linesForTitle(id))
  // O usuário pode ter dado um nome à mão enquanto o Claude respondia.
  if (seVazio && (await loadTitles())[id]) return
  await saveTitle(id, { title, origem: 'claude' })
  await rerender(id)
}

/**
 * Apaga a reunião: áudio, dados das vozes, transcrição (.txt e .md) e nome. Tudo vai para a
 * Lixeira do Windows, de onde dá para recuperar. As amostras de voz já guardadas na equipe
 * ficam.
 */
export async function deleteMeeting(id: string): Promise<void> {
  assertMeetingId(id)
  const paths = [recordingDir(id), dataPath(id), textPath(id), join(getMeetingsDir(), `${id}.md`)]
  for (const path of paths) {
    const present = await stat(path).then(
      () => true,
      () => false
    )
    if (present) await shell.trashItem(path)
  }
  await saveTitle(id, null)
}

/** Caminho do arquivo legível, para abrir no editor do sistema. */
export async function getMeetingFilePath(id: string): Promise<string> {
  const fileName = await transcriptFile(assertMeetingId(id))
  if (!fileName) throw new Error('Esta reunião ainda não foi transcrita.')
  return join(getMeetingsDir(), fileName)
}

/**
 * Depois que uma pessoa ganha uma amostra de voz nova, procura vozes sem nome nas outras
 * reuniões que sejam dela e atualiza essas reuniões.
 */
async function recognizeEverywhere(person: {
  id: string
  voiceprints: Voiceprint[]
}): Promise<void> {
  const team = await getTeamState()
  for (const id of await listStoredIds()) {
    const meeting = await loadStored(id)
    if (!meeting) continue
    let changed = false
    for (const speaker of meeting.speakers) {
      if (!speaker.voiceprint || speaker.personId || speaker.name) continue
      if (findPerson(speaker.voiceprint, [person])) {
        speaker.personId = person.id
        speaker.recognized = true
        changed = true
      }
    }
    if (changed) await saveStored(meeting, team)
  }
}

/** Nomeia uma voz de uma reunião. */
export async function assignSpeaker(
  id: string,
  key: unknown,
  assignment: SpeakerAssignment
): Promise<void> {
  const meeting = await loadStored(assertMeetingId(id))
  if (!meeting) throw new Error('Esta reunião foi transcrita antes da separação de vozes.')
  const speaker = meeting.speakers.find((s) => s.key === key)
  if (!speaker || speaker.key === 'eu' || speaker.key === 'outros') {
    throw new Error('Essa voz não pode ser nomeada.')
  }

  let personId: string | null = null
  switch (assignment.type) {
    case 'membro':
      personId = assignment.personId
      break
    case 'novo-membro':
      personId = await addMember(assignment.name, assignment.consent)
      break
    case 'nome': {
      const name = typeof assignment.name === 'string' ? assignment.name.trim() : ''
      if (!name) throw new Error('Digite um nome.')
      if (name.length > MAX_NAME) throw new Error(`O nome pode ter até ${MAX_NAME} letras.`)
      speaker.personId = null
      speaker.name = name
      speaker.recognized = false
      break
    }
    case 'desconhecido':
      speaker.personId = null
      speaker.name = null
      speaker.recognized = false
      break
    default:
      throw new Error('Opção inválida.')
  }

  let person: { id: string; voiceprints: Voiceprint[] } | null = null
  if (personId) {
    const team = await getTeamState()
    if (!team.members.some((m) => m.id === personId)) {
      throw new Error('Essa pessoa não está mais na equipe.')
    }
    speaker.personId = personId
    speaker.name = null
    speaker.recognized = false
    if (speaker.voiceprint) person = await addVoiceprint(personId, speaker.voiceprint)
  }

  await saveStored(meeting)
  if (person) await recognizeEverywhere(person)
}

/**
 * Gera de novo os .txt de todas as reuniões. Usado quando um nome muda ou alguém sai da equipe;
 * quem saiu volta a aparecer como "Pessoa N".
 */
export async function rerenderAll(removedPersonId?: string): Promise<void> {
  const team = await getTeamState()
  for (const id of await listStoredIds()) {
    const meeting = await loadStored(id)
    if (!meeting) continue
    if (removedPersonId) {
      for (const speaker of meeting.speakers) {
        if (speaker.personId === removedPersonId) {
          speaker.personId = null
          speaker.recognized = false
        }
      }
    }
    await saveStored(meeting, team)
  }
}
