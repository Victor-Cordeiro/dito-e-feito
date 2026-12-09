import { app, Menu, nativeImage, Tray } from 'electron'
import icon from '../../resources/icon.png?asset'
import type { RecorderStatus } from '../shared/types'
import {
  isWidgetVisible,
  onWidgetVisibilityChange,
  setWidgetVisible,
  showMainWindow
} from './windows'

let tray: Tray | null = null

const STATUS_LABELS: Record<RecorderStatus, string> = {
  parado: 'Dito e Feito',
  iniciando: 'Dito e Feito: iniciando gravação',
  gravando: 'Dito e Feito: gravando',
  pausado: 'Dito e Feito: gravação pausada',
  finalizando: 'Dito e Feito: salvando gravação'
}

function buildMenu(): Menu {
  return Menu.buildFromTemplate([
    { label: 'Abrir Dito e Feito', click: showMainWindow },
    {
      label: 'Mostrar botão flutuante',
      type: 'checkbox',
      checked: isWidgetVisible(),
      click: (item) => setWidgetVisible(item.checked)
    },
    { type: 'separator' },
    { label: 'Sair', click: () => app.quit() }
  ])
}

/** Ícone ao lado do relógio: o app continua rodando ali mesmo com a janela principal fechada. */
export function createTray(): void {
  if (tray) return
  tray = new Tray(nativeImage.createFromPath(icon).resize({ width: 16, height: 16 }))
  tray.setToolTip(STATUS_LABELS.parado)
  tray.setContextMenu(buildMenu())
  tray.on('click', showMainWindow)
  // O "x" do botão flutuante e a janela principal também mudam a visibilidade: o menu acompanha.
  onWidgetVisibilityChange(() => tray?.setContextMenu(buildMenu()))
}

export function setTrayStatus(status: RecorderStatus): void {
  tray?.setToolTip(STATUS_LABELS[status])
}
