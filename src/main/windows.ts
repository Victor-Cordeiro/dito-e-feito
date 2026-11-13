import { BrowserWindow, screen, shell } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { getSettings, updateWidgetSettings } from './settings'

const WIDGET_SIZE = { width: 232, height: 56 }
const WIDGET_MARGIN = 24

let mainWindow: BrowserWindow | null = null
let widgetWindow: BrowserWindow | null = null

function preloadPath(): string {
  return join(__dirname, '../preload/index.js')
}

/** Carrega a interface; `view` escolhe qual tela o mesmo pacote deve mostrar. */
function loadView(window: BrowserWindow, view: 'principal' | 'flutuante'): void {
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    window.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#${view}`)
  } else {
    window.loadFile(join(__dirname, '../renderer/index.html'), { hash: view })
  }
}

/** Abre a janela principal, ou traz para a frente a que já existe. */
export function showMainWindow(): void {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.show()
    mainWindow.focus()
    return
  }

  const window = new BrowserWindow({
    width: 960,
    height: 720,
    minWidth: 640,
    minHeight: 480,
    show: false,
    title: 'Dito e Feito',
    icon,
    autoHideMenuBar: true,
    webPreferences: { preload: preloadPath(), sandbox: false }
  })
  mainWindow = window

  window.on('ready-to-show', () => window.show())
  window.on('closed', () => {
    mainWindow = null
  })

  // Links externos abrem no navegador do sistema, nunca dentro do app.
  window.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  loadView(window, 'principal')
}

/** Usa a posição salva se ela ainda cabe em algum monitor; senão, o canto inferior direito. */
function widgetPosition(): { x: number; y: number } {
  const saved = getSettings().widget.position
  if (saved) {
    const visible = screen.getAllDisplays().some(({ workArea }) => {
      return (
        saved.x >= workArea.x &&
        saved.y >= workArea.y &&
        saved.x + WIDGET_SIZE.width <= workArea.x + workArea.width &&
        saved.y + WIDGET_SIZE.height <= workArea.y + workArea.height
      )
    })
    if (visible) return saved
  }

  const { workArea } = screen.getPrimaryDisplay()
  return {
    x: workArea.x + workArea.width - WIDGET_SIZE.width - WIDGET_MARGIN,
    y: workArea.y + workArea.height - WIDGET_SIZE.height - WIDGET_MARGIN
  }
}

/**
 * Botão flutuante: uma janelinha sem moldura, sempre por cima das outras. É ela que grava, então
 * existe durante toda a vida do app, mesmo quando está oculta.
 */
export function createWidgetWindow(): void {
  if (widgetWindow) return

  const window = new BrowserWindow({
    ...WIDGET_SIZE,
    ...widgetPosition(),
    show: false,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    title: 'Dito e Feito: gravador',
    webPreferences: {
      preload: preloadPath(),
      sandbox: false,
      // A gravação tem de continuar normalmente com a janela oculta.
      backgroundThrottling: false
    }
  })
  widgetWindow = window

  // O nível "screen-saver" mantém o botão visível também sobre apps em tela cheia.
  window.setAlwaysOnTop(true, 'screen-saver')

  window.on('ready-to-show', () => {
    if (getSettings().widget.visible) window.showInactive()
  })
  window.on('moved', () => {
    const [x, y] = window.getPosition()
    updateWidgetSettings({ position: { x, y } })
  })
  window.on('closed', () => {
    widgetWindow = null
  })

  loadView(window, 'flutuante')
}

export function isWidgetVisible(): boolean {
  return getSettings().widget.visible
}

export function setWidgetVisible(visible: boolean): void {
  updateWidgetSettings({ visible })
  if (!widgetWindow) return
  if (visible) widgetWindow.showInactive()
  else widgetWindow.hide()
}

/** Envia uma mensagem para a janela que grava. */
export function sendToWidget(channel: string, payload?: unknown): void {
  if (!widgetWindow) throw new Error('O gravador não está disponível.')
  widgetWindow.webContents.send(channel, payload)
}

/** Envia uma mensagem para todas as janelas abertas. */
export function broadcast(channel: string, payload?: unknown): void {
  for (const window of BrowserWindow.getAllWindows()) {
    if (!window.isDestroyed()) window.webContents.send(channel, payload)
  }
}
