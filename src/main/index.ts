import { app, shell, desktopCapturer, ipcMain, session } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import {
  IDLE_RECORDER_STATE,
  type RecorderCommand,
  type RecorderState,
  type RecorderStatus
} from '../shared/types'
import { downloadModel, getModelStatus } from './models'
import {
  appendAudioChunk,
  listRecordings,
  recordingDir,
  startRecording,
  stopRecording
} from './recording'
import { ensureDataDirs, getDataDir, listMeetings } from './storage'
import { getTranscriptionQueue, initTranscription, queueTranscriptions } from './transcription'
import { createTray, setTrayStatus } from './tray'
import { broadcast, createWidgetWindow, sendToWidget, showMainWindow } from './windows'

const RECORDER_COMMANDS: readonly RecorderCommand[] = ['iniciar', 'pausar', 'retomar', 'parar']

/** Último estado publicado pelo gravador, para janelas que abrem depois. */
let recorderState: RecorderState = IDLE_RECORDER_STATE

async function openFolder(path: string): Promise<void> {
  const error = await shell.openPath(path)
  if (error) throw new Error(error)
}

function registerIpc(): void {
  ipcMain.handle('app:openMain', () => showMainWindow())

  ipcMain.handle('data:getDir', () => getDataDir())
  ipcMain.handle('data:openDir', () => openFolder(getDataDir()))
  ipcMain.handle('meetings:list', () => listMeetings())
  ipcMain.handle('meetings:open', async (_event, fileName: string) => {
    // Só abre arquivos que o próprio app listou, nunca um caminho vindo da interface.
    const meetings = await listMeetings()
    const meeting = meetings.find((m) => m.fileName === fileName)
    if (!meeting) throw new Error(`Reunião não encontrada: ${fileName}`)
    await openFolder(meeting.path)
  })

  // Qualquer janela acompanha o gravador e manda comandos; quem executa é o botão flutuante.
  ipcMain.handle('recorder:getState', () => recorderState)
  ipcMain.handle('recorder:command', (_event, command: RecorderCommand) => {
    if (!RECORDER_COMMANDS.includes(command)) throw new Error(`Comando inválido: ${command}`)
    sendToWidget('recorder:command', command)
  })
  ipcMain.on('recorder:state', (_event, state: RecorderState) => {
    const previous: RecorderStatus = recorderState.status
    recorderState = state
    broadcast('recorder:state', state)
    if (state.status !== previous) setTrayStatus(state.status)
  })

  ipcMain.handle('recording:start', () => startRecording())
  ipcMain.on('recording:chunk', (_event, track, pcm) => appendAudioChunk(track, pcm))
  ipcMain.handle('recording:stop', async () => {
    const result = await stopRecording()
    broadcast('library:changed')
    // A gravação entra sozinha na fila de transcrição, se o modelo já estiver baixado.
    getModelStatus()
      .then((model) => (model.installed ? queueTranscriptions([result.id]) : undefined))
      .catch((error) => console.error('Não foi possível pôr a gravação na fila:', error))
    return result
  })
  ipcMain.handle('recording:list', () => listRecordings())
  ipcMain.handle('recording:openDir', (_event, id: string) => openFolder(recordingDir(id)))

  ipcMain.handle('model:status', () => getModelStatus())
  ipcMain.handle('model:download', async (event) => {
    await downloadModel((progress) => {
      if (!event.sender.isDestroyed()) event.sender.send('model:downloadProgress', progress)
    })
    broadcast('library:changed')
  })

  initTranscription({
    onQueueChanged: (queue) => broadcast('transcription:queue', queue),
    onFinished: () => broadcast('library:changed'),
    onFailed: (failure) => broadcast('transcription:failed', failure)
  })
  ipcMain.handle('transcription:queue', async (_event, ids: unknown) => {
    if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string')) {
      throw new Error('Lista de gravações inválida.')
    }
    await queueTranscriptions(ids)
  })
  ipcMain.handle('transcription:getQueue', () => getTranscriptionQueue())
}

/**
 * Quando a interface chama `getDisplayMedia`, entrega o áudio de saída do sistema (loopback):
 * é assim que o app ouve os outros participantes em qualquer aplicativo de chamada.
 * A API exige uma fonte de vídeo junto; a interface descarta o vídeo assim que recebe.
 */
function registerSystemAudioCapture(): void {
  session.defaultSession.setDisplayMediaRequestHandler((_request, callback) => {
    desktopCapturer.getSources({ types: ['screen'] }).then(
      (sources) => callback({ video: sources[0], audio: 'loopback' }),
      () => callback({})
    )
  })
}

// Só uma cópia do app roda por vez: abrir o atalho de novo traz a janela principal para a frente.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => showMainWindow())

  app.whenReady().then(async () => {
    electronApp.setAppUserModelId('io.github.victor-cordeiro.ditoefeito')

    // F12 abre o DevTools em desenvolvimento; Ctrl+R é ignorado em produção.
    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    await ensureDataDirs()
    registerIpc()
    registerSystemAudioCapture()
    createTray()
    createWidgetWindow()
    showMainWindow()

    app.on('activate', () => showMainWindow())
  })

  // Fechar a janela principal não encerra o app: o botão flutuante e o ícone ao lado do relógio
  // continuam disponíveis. Para sair, use "Sair" no menu do ícone.
  app.on('window-all-closed', () => {})
}
