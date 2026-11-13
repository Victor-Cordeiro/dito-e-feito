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
}

const DEFAULTS: Settings = {
  widget: { visible: true, position: null }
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
    current = { widget: { ...DEFAULTS.widget, ...saved.widget } }
  } catch {
    // Arquivo ausente ou corrompido: volta ao padrão.
    current = structuredClone(DEFAULTS)
  }
  return current
}

/** Altera as configurações do botão flutuante e grava no disco pouco depois. */
export function updateWidgetSettings(patch: Partial<Settings['widget']>): void {
  const settings = getSettings()
  settings.widget = { ...settings.widget, ...patch }

  // Arrastar a janela dispara muitos eventos seguidos; só o último precisa ir para o disco.
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    writeFile(settingsPath(), JSON.stringify(settings, null, 2), 'utf8').catch((error) =>
      console.error('Não foi possível salvar as configurações:', error)
    )
  }, 400)
}
