import { app } from 'electron'
import { mkdir } from 'fs/promises'
import { join } from 'path'

// Não há banco de dados: tudo são arquivos.
// - Documentos/Dito e Feito/reunioes: a transcrição legível de cada reunião (.txt).
// - %APPDATA%/dito-e-feito: áudio, dados das vozes, equipe e modelos. Fica fora de Documentos
//   porque Documentos costuma ser sincronizado com a nuvem (OneDrive), e a voz das pessoas não
//   deve sair da máquina.

/** Formato do id de uma gravação e da reunião dela: a data e a hora do início. */
const MEETING_ID = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$/

export function isMeetingId(id: unknown): id is string {
  return typeof id === 'string' && MEETING_ID.test(id)
}

/** Rejeita qualquer id fora do formato gerado pelo app antes de usá-lo num caminho. */
export function assertMeetingId(id: unknown): string {
  if (!isMeetingId(id)) throw new Error(`Identificador de reunião inválido: ${String(id)}`)
  return id
}

export function getDataDir(): string {
  return join(app.getPath('documents'), 'Dito e Feito')
}

/** Transcrições legíveis, uma por reunião. */
export function getMeetingsDir(): string {
  return join(getDataDir(), 'reunioes')
}

/** Áudio bruto das gravações, uma pasta por gravação com uma trilha por arquivo. */
export function getRecordingsDir(): string {
  return join(app.getPath('userData'), 'gravacoes')
}

/**
 * Dados de cada reunião que o .txt não guarda: as falas com horário e as impressões de voz de
 * quem falou, usadas para nomear e reconhecer as pessoas.
 */
export function getMeetingDataDir(): string {
  return join(app.getPath('userData'), 'reunioes')
}

/** Nomes das reuniões, dados à mão ou gerados pelo Claude. */
export function getTitlesPath(): string {
  return join(app.getPath('userData'), 'titulos.json')
}

export async function ensureDataDirs(): Promise<void> {
  await mkdir(getMeetingsDir(), { recursive: true })
  await mkdir(getRecordingsDir(), { recursive: true })
  await mkdir(getMeetingDataDir(), { recursive: true })
}
