import { app } from 'electron'
import { mkdir, readdir, stat } from 'fs/promises'
import { join } from 'path'
import type { MeetingFile } from '../shared/types'

// Não há banco de dados: a pasta de dados é a fonte da verdade.
// Cada reunião é um arquivo Markdown em `reunioes/`.

export function getDataDir(): string {
  return join(app.getPath('documents'), 'Dito e Feito')
}

export function getMeetingsDir(): string {
  return join(getDataDir(), 'reunioes')
}

/**
 * Áudio bruto das gravações, uma pasta por gravação com uma trilha por arquivo.
 * Fica na pasta de dados do app, e não em Documentos, porque Documentos costuma ser sincronizado
 * com a nuvem (OneDrive) e a voz dos participantes não deve sair da máquina.
 */
export function getRecordingsDir(): string {
  return join(app.getPath('userData'), 'gravacoes')
}

export async function ensureDataDirs(): Promise<void> {
  await mkdir(getMeetingsDir(), { recursive: true })
  await mkdir(getRecordingsDir(), { recursive: true })
}

export async function listMeetings(): Promise<MeetingFile[]> {
  const dir = getMeetingsDir()
  const entries = await readdir(dir, { withFileTypes: true })
  const files = entries.filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.md'))

  const meetings = await Promise.all(
    files.map(async (file) => {
      const path = join(dir, file.name)
      const info = await stat(path)
      return { fileName: file.name, path, modifiedAt: info.mtime.toISOString() }
    })
  )

  return meetings.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))
}
