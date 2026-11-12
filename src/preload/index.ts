import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { DitoApi } from '../shared/types'

// Única ponte entre a interface e o processo principal.
const api: DitoApi = {
  getDataDir: () => ipcRenderer.invoke('data:getDir'),
  listMeetings: () => ipcRenderer.invoke('meetings:list'),
  openDataDir: () => ipcRenderer.invoke('data:openDir')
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
