import { app, shell, desktopCapturer, ipcMain, session } from 'electron'
import { join } from 'path'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import {
  IDLE_RECORDER_STATE,
  type AppSettings,
  type RecorderCommand,
  type RecorderState,
  type RecorderStatus
} from '../shared/types'
import {
  assignSpeaker,
  deleteMeeting,
  generateMeetingTitle,
  getMeeting,
  getMeetingFilePath,
  listMeetings,
  renameMeeting,
  rerenderAll,
  searchMeetings
} from './meetings'
import { downloadModel, getModelStatus } from './models'
import {
  activeRecordingId,
  appendAudioChunk,
  recordingDir,
  startRecording,
  stopRecording
} from './recording'
import { getSettings, updateAutomation } from './settings'
import { ensureDataDirs, getDataDir, getMeetingsDir } from './storage'
import {
  addMember,
  forgetVoice,
  getTeamState,
  removeMember,
  renameMember,
  setSelfName
} from './team'
import {
  getTranscriptionQueue,
  initTranscription,
  queueTranscriptions,
  removeFromQueue
} from './transcription'
import { getClaudeStatus, openClaudeLogin } from './titles'
import { createTray, setTrayStatus } from './tray'
import {
  broadcast,
  createWidgetWindow,
  dragWidget,
  isWidgetVisible,
  resizeWidget,
  sendToWidget,
  setWidgetVisible,
  showMainWindow
} from './windows'

const RECORDER_COMMANDS: readonly RecorderCommand[] = [
  'iniciar',
  'pausar',
  'retomar',
  'parar',
  'mutar',
  'desmutar'
]

/** Último estado publicado pelo gravador, para janelas que abrem depois. */
let recorderState: RecorderState = IDLE_RECORDER_STATE

function appSettings(): AppSettings {
  const settings = getSettings()
  return {
    autoTranscribe: settings.autoTranscribe,
    autoTitle: settings.autoTitle,
    // Fora do app instalado, o Windows abriria o Electron puro, sem o app.
    openAtLogin: app.isPackaged ? app.getLoginItemSettings().openAtLogin : null,
    version: app.getVersion(),
    transcriptsDir: getMeetingsDir(),
    appDataDir: app.getPath('userData')
  }
}

async function openFolder(path: string): Promise<void> {
  const error = await shell.openPath(path)
  if (error) throw new Error(error)
}

function registerIpc(): void {
  ipcMain.handle('app:openMain', () => showMainWindow())
  ipcMain.handle('widget:getVisible', () => isWidgetVisible())
  ipcMain.handle('widget:setVisible', (_event, visible: unknown) =>
    setWidgetVisible(visible === true)
  )
  ipcMain.on('widget:drag', (_event, phase: unknown) => dragWidget(phase))
  ipcMain.on('widget:size', (_event, width: unknown) => resizeWidget(width))

  ipcMain.handle('data:getDir', () => getDataDir())
  ipcMain.handle('data:openDir', () => openFolder(getDataDir()))
  ipcMain.handle('data:openAppDir', () => openFolder(app.getPath('userData')))

  ipcMain.handle('settings:get', () => appSettings())
  ipcMain.handle('settings:update', (_event, patch: Record<string, unknown>) => {
    updateAutomation(patch ?? {})
    if (app.isPackaged && typeof patch?.openAtLogin === 'boolean') {
      app.setLoginItemSettings({ openAtLogin: patch.openAtLogin })
    }
    return appSettings()
  })
  ipcMain.handle('claude:status', () => getClaudeStatus())
  ipcMain.handle('claude:login', () => openClaudeLogin())

  // A interface só manda ids e escolhas; os caminhos são sempre montados aqui.
  ipcMain.handle('meetings:list', () => listMeetings())
  ipcMain.handle('meetings:get', (_event, id: string) => getMeeting(id))
  ipcMain.handle('meetings:search', (_event, query: unknown) => searchMeetings(query))
  ipcMain.handle('meetings:openFile', async (_event, id: string) =>
    openFolder(await getMeetingFilePath(id))
  )
  ipcMain.handle('meetings:assignSpeaker', async (_event, id: string, key, assignment) => {
    await assignSpeaker(id, key, assignment)
    broadcast('library:changed')
  })
  ipcMain.handle('meetings:rename', async (_event, id: string, title: unknown) => {
    await renameMeeting(id, title)
    broadcast('library:changed')
  })
  ipcMain.handle('meetings:generateTitle', async (_event, id: string) => {
    await generateMeetingTitle(id)
    broadcast('library:changed')
  })
  ipcMain.handle('meetings:delete', async (_event, id: string) => {
    if (activeRecordingId() === id) throw new Error('Esta reunião ainda está sendo gravada.')
    removeFromQueue(id)
    await deleteMeeting(id)
    broadcast('library:changed')
  })

  const changingTeam =
    <A extends unknown[]>(action: (...args: A) => Promise<unknown>, rerender = true) =>
    async (_event: unknown, ...args: A): Promise<void> => {
      await action(...args)
      if (rerender) await rerenderAll()
      broadcast('library:changed')
    }
  ipcMain.handle('team:get', () => getTeamState())
  ipcMain.handle('team:setSelfName', changingTeam(setSelfName))
  ipcMain.handle(
    'team:add',
    changingTeam((name: unknown, consent: unknown) => addMember(name, consent), false)
  )
  ipcMain.handle('team:rename', changingTeam(renameMember))
  ipcMain.handle('team:forgetVoice', changingTeam(forgetVoice, false))
  ipcMain.handle('team:remove', async (_event, id: string) => {
    await removeMember(id)
    await rerenderAll(id)
    broadcast('library:changed')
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
    // A gravação entra sozinha na fila de transcrição, se o modelo já estiver baixado e a
    // pessoa não tiver desligado isso nas Configurações.
    if (!getSettings().autoTranscribe) return result
    getModelStatus()
      .then((model) => (model.installed ? queueTranscriptions([result.id]) : undefined))
      .catch((error) => console.error('Não foi possível pôr a gravação na fila:', error))
    return result
  })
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

// Os dados ficam sempre em %APPDATA%/dito-e-feito, no app instalado e no de desenvolvimento.
// O nome do produto ("Dito e Feito") mudaria a pasta no instalado. Os testes passam
// --user-data-dir para ter um perfil separado, e isso vale mais.
if (!app.commandLine.hasSwitch('user-data-dir')) {
  app.setPath('userData', join(app.getPath('appData'), 'dito-e-feito'))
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
