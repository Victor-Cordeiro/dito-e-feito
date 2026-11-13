import {
  IDLE_RECORDER_STATE,
  type RecorderCommand,
  type RecorderState
} from '../../../shared/types'
import { createRecorder } from './recorder'

export interface RecorderHost {
  subscribe: (listener: () => void) => () => void
  getState: () => RecorderState
  handle: (command: RecorderCommand) => void
}

let host: RecorderHost | null = null

/**
 * O gravador da janela do botão flutuante. É criado só na primeira chamada, para que a janela
 * principal (que carrega o mesmo pacote) nunca passe a gravar nem a responder comandos.
 */
export function getRecorderHost(): RecorderHost {
  if (host) return host

  let state = IDLE_RECORDER_STATE
  const listeners = new Set<() => void>()

  const recorder = createRecorder((next) => {
    state = next
    window.api.publishRecorderState(next)
    listeners.forEach((listener) => listener())
  })
  // Comandos vindos de outras janelas chegam pelo processo principal.
  window.api.onRecorderCommand(recorder.handle)

  host = {
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getState: () => state,
    handle: recorder.handle
  }
  return host
}
