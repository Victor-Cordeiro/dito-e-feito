import { app } from 'electron'
import { readFileSync } from 'fs'
import { writeFile } from 'fs/promises'
import { join } from 'path'

export interface Settings {
  widget: {
    visible: boolean
    /** Posição salva do botão flutuante; nula enquanto o usuário não o arrastou. */
    position: { x: number; y: number } | null
  }
  /** Pôr a gravação na fila de transcrição assim que ela para. */
  autoTranscribe: boolean
  /** Pedir ao Claude Code um nome para a reunião logo depois de transcrever. */
  autoTitle: boolean
}

const DEFAULTS: Settings = {
  widget: { visible: true, position: null },
  autoTranscribe: true,
  autoTitle: true
}

function settingsPath(): string {
  return join(app.getPath('userData'), 'settings.json')
}

let current: Settings | null = null
let saveTimer: NodeJS.Timeout | null = null

export function getSettings(): Settings {
  if (current) return current
  try {
    const saved = JSON.parse(readFileSync(settingsPath(), 'utf8')) as Partial<Settings>
    current = {
      widget: { ...DEFAULTS.widget, ...saved.widget },
      autoTranscribe: saved.autoTranscribe ?? DEFAULTS.autoTranscribe,
      autoTitle: saved.autoTitle ?? DEFAULTS.autoTitle
    }
  } catch {
    // Arquivo ausente ou corrompido: volta ao padrão.
    current = structuredClone(DEFAULTS)
  }
  return current
}

// Arrastar a janela dispara muitos eventos seguidos; só o último precisa ir para o disco.
function saveSoon(): void {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    writeFile(settingsPath(), JSON.stringify(getSettings(), null, 2), 'utf8').catch((error) =>
      console.error('Não foi possível salvar as configurações:', error)
    )
  }, 400)
}

/** Altera as configurações do botão flutuante e grava no disco pouco depois. */
export function updateWidgetSettings(patch: Partial<Settings['widget']>): void {
  const settings = getSettings()
  settings.widget = { ...settings.widget, ...patch }
  saveSoon()
}

/** Liga ou desliga o que o app faz sozinho depois de gravar. */
export function updateAutomation(patch: { autoTranscribe?: unknown; autoTitle?: unknown }): void {
  const settings = getSettings()
  if (typeof patch.autoTranscribe === 'boolean') settings.autoTranscribe = patch.autoTranscribe
  if (typeof patch.autoTitle === 'boolean') settings.autoTitle = patch.autoTitle
  saveSoon()
}
