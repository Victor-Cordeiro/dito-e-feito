import { ElectronAPI } from '@electron-toolkit/preload'
import type { DitoApi } from '../shared/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: DitoApi
  }
}
