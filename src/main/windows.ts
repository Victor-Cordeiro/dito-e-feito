import { BrowserWindow, screen, shell, type Point, type Rectangle } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { getSettings, updateWidgetSettings } from './settings'

// A largura acompanha a pílula (resizeWidget): estreita parada, mais larga gravando. Este é só o
// tamanho inicial, perto do estado parado.
const WIDGET_SIZE = { width: 200, height: 56 }
const WIDGET_WIDTH_LIMITS = { min: 120, max: 480 }
const WIDGET_MARGIN = 24

let mainWindow: BrowserWindow | null = null
let widgetWindow: BrowserWindow | null = null
/** Largura da pílula, medida pela página. Nunca lida da janela, que o Windows pode ter esticado. */
let widgetWidth = WIDGET_SIZE.width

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
    // Largura para a lista e a reunião aberta lado a lado; abaixo de 900 px vira uma coluna.
    width: 1120,
    height: 760,
    minWidth: 420,
    minHeight: 520,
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

/**
 * Traz a posição para dentro da área útil do monitor mais próximo (sem a barra de tarefas), para
 * o botão nunca ficar escondido ou cortado.
 */
function insideScreen(point: Point, width = widgetWidth): Point {
  const { workArea } = screen.getDisplayNearestPoint(point)
  return {
    x: Math.min(Math.max(point.x, workArea.x), workArea.x + workArea.width - width),
    y: Math.min(Math.max(point.y, workArea.y), workArea.y + workArea.height - WIDGET_SIZE.height)
  }
}

/** A posição salva, trazida para dentro da tela; sem posição salva, o canto inferior direito. */
function widgetPosition(): { x: number; y: number } {
  const saved = getSettings().widget.position
  if (saved) return insideScreen(saved)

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
  // O Windows reescala a janela quando ela passa para um monitor com outra escala (100% e 125%,
  // por exemplo), e o tamanho errado ia se acumulando: em 10/12 o botão virou uma coluna da
  // altura da tela. O tamanho certo é sempre o daqui.
  window.on('resize', () => {
    const bounds = window.getBounds()
    if (!sizeIsRight(bounds)) window.setBounds({ x: bounds.x, y: bounds.y, ...widgetSize() })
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

function widgetSize(): { width: number; height: number } {
  return { width: widgetWidth, height: WIDGET_SIZE.height }
}

/** Num monitor com escala, o Windows arredonda o tamanho em 1 ou 2 px; isso não é erro. */
function sizeIsRight(bounds: Rectangle): boolean {
  return (
    Math.abs(bounds.width - widgetWidth) <= 2 && Math.abs(bounds.height - WIDGET_SIZE.height) <= 2
  )
}

/** Põe o botão no lugar, sempre com o tamanho certo. */
function placeWidget(position: Point): void {
  if (!widgetWindow) return
  const bounds = { ...position, ...widgetSize() }
  widgetWindow.setBounds(bounds)
  // Ao mudar de monitor, o Windows pode reescalar a janela logo depois: aplica de novo.
  if (!sizeIsRight(widgetWindow.getBounds())) widgetWindow.setBounds(bounds)
}

/**
 * Ajusta a largura da janela à da pílula, que a página mede. O lado direito fica no lugar (abrir
 * e esconder não saem de baixo do mouse, e ao parar de gravar ela volta exatamente para onde
 * estava); se crescer além da tela, a janela volta para dentro dela.
 */
export function resizeWidget(width: unknown): void {
  if (!widgetWindow || typeof width !== 'number' || !Number.isFinite(width)) return
  const next = Math.round(
    Math.min(Math.max(width, WIDGET_WIDTH_LIMITS.min), WIDGET_WIDTH_LIMITS.max)
  )
  if (next === widgetWidth) return
  const [x, y] = widgetWindow.getPosition()
  const anchored = { x: x + widgetWidth - next, y }
  widgetWidth = next
  placeWidget(dragOrigin ? anchored : insideScreen(anchored))
}

export function isWidgetVisible(): boolean {
  return getSettings().widget.visible
}

let dragOrigin: { window: Point; cursor: Point } | null = null

/**
 * Arraste do botão flutuante. A página só avisa quando o arraste começa, anda e termina; a
 * posição vem daqui, da janela e do cursor reais. A área de arrastar do Electron falha em
 * janelas transparentes sem moldura no Windows, e a posição que a página enxerga chega
 * atrasada depois que a janela se move.
 */
export function dragWidget(phase: unknown): void {
  if (!widgetWindow) return
  const cursor = screen.getCursorScreenPoint()

  if (phase === 'inicio') {
    const [x, y] = widgetWindow.getPosition()
    dragOrigin = { window: { x, y }, cursor }
    return
  }
  if (!dragOrigin) return

  const target = {
    x: dragOrigin.window.x + cursor.x - dragOrigin.cursor.x,
    y: dragOrigin.window.y + cursor.y - dragOrigin.cursor.y
  }
  // Durante o arraste a janela segue o cursor livremente; ao soltar, volta para dentro da tela.
  const position = phase === 'fim' ? insideScreen(target) : target
  placeWidget(position)
  if (phase === 'fim') {
    dragOrigin = null
    updateWidgetSettings({ position })
  }
}

const visibilityListeners = new Set<(visible: boolean) => void>()

/** Avisa quando o botão flutuante é mostrado ou escondido (o menu do ícone acompanha). */
export function onWidgetVisibilityChange(listener: (visible: boolean) => void): void {
  visibilityListeners.add(listener)
}

/**
 * Mostra ou esconde o botão flutuante. Escondido, ele continua gravando se estiver gravando: a
 * janela só some da tela. A escolha fica salva para a próxima vez que o app abrir.
 */
export function setWidgetVisible(visible: boolean): void {
  updateWidgetSettings({ visible })
  if (widgetWindow) {
    if (visible) widgetWindow.showInactive()
    else widgetWindow.hide()
  }
  broadcast('widget:visibility', visible)
  visibilityListeners.forEach((listener) => listener(visible))
}

/** Envia uma mensagem para a janela que grava. */
export function sendToWidget(channel: string, payload?: unknown): void {
  if (!widgetWindow) throw new Error('O gravador não está disponível.')
  widgetWindow.webContents.send(channel, payload)
}

/** Envia uma mensagem para todas as janelas abertas. */
export function broadcast(channel: string, payload?: unknown): void {
  for (const window of BrowserWindow.getAllWindows()) {
    if (window.isDestroyed() || window.webContents.isDestroyed()) continue
    try {
      window.webContents.send(channel, payload)
    } catch {
      // A janela está fechando: não há mais ninguém para avisar.
    }
  }
}
