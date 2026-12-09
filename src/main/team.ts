// Equipe: as pessoas que aparecem sempre nas reuniões, com as impressões de voz que o usuário
// autorizou guardar. Fica só neste computador, em %APPDATA%/dito-e-feito/equipe.json.
import { app } from 'electron'
import { randomUUID } from 'crypto'
import { readFile, rename, writeFile } from 'fs/promises'
import { join } from 'path'
import type { TeamState } from '../shared/types'
import { MAX_VOICEPRINTS_PER_PERSON, type TeamVoice, type Voiceprint } from './voiceprints'

interface StoredMember {
  id: string
  name: string
  voiceprints: Voiceprint[]
  consentAt: string | null
  createdAt: string
}

interface StoredTeam {
  version: 1
  selfName: string
  members: StoredMember[]
}

const MAX_NAME = 60

function teamPath(): string {
  return join(app.getPath('userData'), 'equipe.json')
}

let cache: StoredTeam | null = null

async function load(): Promise<StoredTeam> {
  if (cache) return cache
  try {
    const saved = JSON.parse(await readFile(teamPath(), 'utf8')) as StoredTeam
    cache = { version: 1, selfName: saved.selfName || 'Eu', members: saved.members ?? [] }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    cache = { version: 1, selfName: 'Eu', members: [] }
  }
  return cache
}

/** Grava num arquivo temporário e renomeia: um travamento no meio nunca corrompe a equipe. */
async function save(team: StoredTeam): Promise<void> {
  const path = teamPath()
  await writeFile(`${path}.tmp`, JSON.stringify(team, null, 2), 'utf8')
  await rename(`${path}.tmp`, path)
}

function cleanName(name: unknown): string {
  const clean = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : ''
  if (!clean) throw new Error('Digite um nome.')
  if (clean.length > MAX_NAME) throw new Error(`O nome pode ter até ${MAX_NAME} letras.`)
  return clean
}

function findMember(team: StoredTeam, id: string): StoredMember {
  const member = team.members.find((m) => m.id === id)
  if (!member) throw new Error('Essa pessoa não está mais na equipe.')
  return member
}

export async function getTeamState(): Promise<TeamState> {
  const team = await load()
  return {
    selfName: team.selfName,
    members: team.members.map((m) => ({
      id: m.id,
      name: m.name,
      voiceSamples: m.voiceprints.length,
      consentAt: m.consentAt
    }))
  }
}

/** Vozes guardadas, para o processo de transcrição reconhecer as pessoas. */
export async function getTeamVoices(): Promise<TeamVoice[]> {
  const team = await load()
  return team.members
    .filter((m) => m.voiceprints.length > 0)
    .map((m) => ({ id: m.id, voiceprints: m.voiceprints }))
}

export async function setSelfName(name: unknown): Promise<void> {
  const team = await load()
  team.selfName = cleanName(name)
  await save(team)
}

/**
 * Cria uma pessoa na equipe. `consent` registra que o usuário confirmou que a pessoa concordou em
 * ter a voz guardada: a impressão de voz é dado biométrico.
 */
export async function addMember(name: unknown, consent: unknown): Promise<string> {
  if (consent !== true) throw new Error('Confirme que a pessoa concordou em ter a voz guardada.')
  const team = await load()
  const clean = cleanName(name)
  if (team.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) {
    throw new Error(`Já existe alguém chamado ${clean} na equipe.`)
  }
  const now = new Date().toISOString()
  const id = randomUUID()
  team.members.push({ id, name: clean, voiceprints: [], consentAt: now, createdAt: now })
  await save(team)
  return id
}

export async function renameMember(id: string, name: unknown): Promise<void> {
  const team = await load()
  const member = findMember(team, id)
  const clean = cleanName(name)
  if (team.members.some((m) => m.id !== id && m.name.toLowerCase() === clean.toLowerCase())) {
    throw new Error(`Já existe alguém chamado ${clean} na equipe.`)
  }
  member.name = clean
  await save(team)
}

/** Tira a pessoa da equipe e apaga as amostras de voz dela. */
export async function removeMember(id: string): Promise<void> {
  const team = await load()
  findMember(team, id)
  team.members = team.members.filter((m) => m.id !== id)
  await save(team)
}

/** Apaga as amostras de voz da pessoa, mantendo-a na equipe. */
export async function forgetVoice(id: string): Promise<void> {
  const team = await load()
  findMember(team, id).voiceprints = []
  await save(team)
}

/** Guarda mais uma amostra de voz da pessoa; as mais antigas saem quando passa do limite. */
export async function addVoiceprint(id: string, voiceprint: Voiceprint): Promise<TeamVoice> {
  const team = await load()
  const member = findMember(team, id)
  member.voiceprints = [...member.voiceprints, voiceprint].slice(-MAX_VOICEPRINTS_PER_PERSON)
  await save(team)
  return { id: member.id, voiceprints: member.voiceprints }
}
