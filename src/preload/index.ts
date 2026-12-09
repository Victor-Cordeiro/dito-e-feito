import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { DitoApi, Unsubscribe } from '../shared/types'

function subscribe<T>(channel: string, listener: (payload: T) => void): Unsubscribe {
  const handler = (_event: IpcRendererEvent, payload: T): void => listener(payload)
  ipcRenderer.on(channel, handler)
  return () => ipcRenderer.removeListener(channel, handler)
}

// Única ponte entre a interface e o processo principal.
const api: DitoApi = {
  getDataDir: () => ipcRenderer.invoke('data:getDir'),
  listMeetings: () => ipcRenderer.invoke('meetings:list'),
  openMeeting: (fileName) => ipcRenderer.invoke('meetings:open', fileName),
  openDataDir: () => ipcRenderer.invoke('data:openDir'),

  getRecorderState: () => ipcRenderer.invoke('recorder:getState'),
  onRecorderState: (listener) => subscribe('recorder:state', listener),
  sendRecorderCommand: (command) => ipcRenderer.invoke('recorder:command', command),
  onLibraryChanged: (listener) => subscribe<void>('library:changed', () => listener()),
  openMainWindow: () => ipcRenderer.invoke('app:openMain'),

  onRecorderCommand: (listener) => subscribe('recorder:command', listener),
  publishRecorderState: (state) => ipcRenderer.send('recorder:state', state),
  startRecording: () => ipcRenderer.invoke('recording:start'),
  sendAudioChunk: (track, pcm) => ipcRenderer.send('recording:chunk', track, pcm),
  stopRecording: () => ipcRenderer.invoke('recording:stop'),

  listRecordings: () => ipcRenderer.invoke('recording:list'),
  openRecordingDir: (id) => ipcRenderer.invoke('recording:openDir', id),

  getModelStatus: () => ipcRenderer.invoke('model:status'),
  downloadModel: () => ipcRenderer.invoke('model:download'),
  onModelDownloadProgress: (listener) => subscribe('model:downloadProgress', listener),

  queueTranscriptions: (ids) => ipcRenderer.invoke('transcription:queue', ids),
  getTranscriptionQueue: () => ipcRenderer.invoke('transcription:getQueue'),
  onTranscriptionQueue: (listener) => subscribe('transcription:queue', listener),
  onTranscriptionFailed: (listener) => subscribe('transcription:failed', listener)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (definido em index.d.ts)
  window.electron = electronAPI
  // @ts-ignore (definido em index.d.ts)
  window.api = api
}
