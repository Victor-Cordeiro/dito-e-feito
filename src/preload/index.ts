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
  openDataDir: () => ipcRenderer.invoke('data:openDir'),
  openAppDataDir: () => ipcRenderer.invoke('data:openAppDir'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (patch) => ipcRenderer.invoke('settings:update', patch),
  getClaudeStatus: () => ipcRenderer.invoke('claude:status'),
  openClaudeLogin: () => ipcRenderer.invoke('claude:login'),

  getRecorderState: () => ipcRenderer.invoke('recorder:getState'),
  onRecorderState: (listener) => subscribe('recorder:state', listener),
  sendRecorderCommand: (command) => ipcRenderer.invoke('recorder:command', command),
  onLibraryChanged: (listener) => subscribe<void>('library:changed', () => listener()),
  openMainWindow: () => ipcRenderer.invoke('app:openMain'),
  getWidgetVisible: () => ipcRenderer.invoke('widget:getVisible'),
  setWidgetVisible: (visible) => ipcRenderer.invoke('widget:setVisible', visible),
  onWidgetVisibility: (listener) => subscribe('widget:visibility', listener),

  dragWidget: (phase) => ipcRenderer.send('widget:drag', phase),
  resizeWidget: (width) => ipcRenderer.send('widget:size', width),
  onRecorderCommand: (listener) => subscribe('recorder:command', listener),
  publishRecorderState: (state) => ipcRenderer.send('recorder:state', state),
  startRecording: () => ipcRenderer.invoke('recording:start'),
  sendAudioChunk: (track, pcm) => ipcRenderer.send('recording:chunk', track, pcm),
  stopRecording: () => ipcRenderer.invoke('recording:stop'),

  listMeetings: () => ipcRenderer.invoke('meetings:list'),
  getMeeting: (id) => ipcRenderer.invoke('meetings:get', id),
  searchMeetings: (query) => ipcRenderer.invoke('meetings:search', query),
  openMeetingFile: (id) => ipcRenderer.invoke('meetings:openFile', id),
  openRecordingDir: (id) => ipcRenderer.invoke('recording:openDir', id),
  assignSpeaker: (id, speaker, assignment) =>
    ipcRenderer.invoke('meetings:assignSpeaker', id, speaker, assignment),
  renameMeeting: (id, title) => ipcRenderer.invoke('meetings:rename', id, title),
  generateMeetingTitle: (id) => ipcRenderer.invoke('meetings:generateTitle', id),
  deleteMeeting: (id) => ipcRenderer.invoke('meetings:delete', id),

  getTeam: () => ipcRenderer.invoke('team:get'),
  setSelfName: (name) => ipcRenderer.invoke('team:setSelfName', name),
  addTeamMember: (name, consent) => ipcRenderer.invoke('team:add', name, consent),
  renameTeamMember: (id, name) => ipcRenderer.invoke('team:rename', id, name),
  removeTeamMember: (id) => ipcRenderer.invoke('team:remove', id),
  forgetTeamVoice: (id) => ipcRenderer.invoke('team:forgetVoice', id),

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
