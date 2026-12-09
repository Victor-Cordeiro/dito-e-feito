import {
  IDLE_RECORDER_STATE,
  RECORDING_SAMPLE_RATE,
  TRACK_NAMES,
  type RecorderCommand,
  type RecorderState,
  type TrackName
} from '../../../shared/types'
import { errorMessage } from '../errors'
// `no-inline` obriga o build a emitir um arquivo: embutido como data: URL, o módulo é bloqueado
// pela política de segurança da página.
import workletUrl from './pcm-worklet.js?url&no-inline'

interface CaptureSession {
  streams: MediaStream[]
  context: AudioContext
}

function stopStream(stream: MediaStream): void {
  stream.getTracks().forEach((track) => track.stop())
}

/** Áudio de saída do sistema. O processo principal responde a este pedido com o loopback. */
async function getSystemAudio(): Promise<MediaStream> {
  const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
  // Só o áudio interessa: o vídeo da tela é descartado na hora e nunca é gravado.
  display.getVideoTracks().forEach((track) => track.stop())

  const audioTracks = display.getAudioTracks()
  if (audioTracks.length === 0) {
    throw new Error('O sistema não entregou o áudio de saída.')
  }
  return new MediaStream(audioTracks)
}

function toPcm16(samples: Float32Array): { pcm: Int16Array<ArrayBuffer>; level: number } {
  const pcm = new Int16Array(samples.length)
  let sumOfSquares = 0
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]))
    pcm[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff
    sumOfSquares += sample * sample
  }
  return { pcm, level: Math.sqrt(sumOfSquares / samples.length) }
}

export interface Recorder {
  handle: (command: RecorderCommand) => void
}

/**
 * Grava microfone e áudio do sistema como duas trilhas separadas e publica o estado a cada
 * mudança. As duas trilhas passam pelo mesmo nó de áudio, então chegam sempre juntas: pausar
 * e retomar nunca desalinha uma da outra.
 */
export function createRecorder(publish: (state: RecorderState) => void): Recorder {
  let state = IDLE_RECORDER_STATE
  let session: CaptureSession | null = null

  const update = (patch: Partial<RecorderState>): void => {
    state = { ...state, ...patch }
    publish(state)
  }

  const release = async (): Promise<void> => {
    const current = session
    session = null
    if (!current) return
    current.streams.forEach(stopStream)
    if (current.context.state !== 'closed') await current.context.close()
  }

  const onChunk = (event: MessageEvent<Record<TrackName, Float32Array>>): void => {
    // Em pausa o áudio continua chegando, mas é descartado.
    if (state.status !== 'gravando') return

    const levels = { ...state.levels }
    for (const track of TRACK_NAMES) {
      // No mudo, a trilha do microfone grava silêncio: a linha do tempo continua alinhada com a
      // dos outros, e a sua voz não entra na gravação.
      const muted = track === 'microfone' && state.micMuted
      const samples = muted ? new Float32Array(event.data[track].length) : event.data[track]
      const { pcm, level } = toPcm16(samples)
      window.api.sendAudioChunk(track, pcm.buffer)
      levels[track] = level
    }
    const seconds = event.data.microfone.length / RECORDING_SAMPLE_RATE
    update({ levels, elapsedSeconds: state.elapsedSeconds + seconds })
  }

  const start = async (): Promise<void> => {
    if (state.status !== 'parado') return
    update({ ...IDLE_RECORDER_STATE, status: 'iniciando' })

    const streams: MediaStream[] = []
    let context: AudioContext | null = null
    try {
      const microphone = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true },
        video: false
      })
      streams.push(microphone)
      const system = await getSystemAudio()
      streams.push(system)

      context = new AudioContext({ sampleRate: RECORDING_SAMPLE_RATE })
      await context.audioWorklet.addModule(workletUrl)

      const capture = new AudioWorkletNode(context, 'pcm-capture', {
        numberOfInputs: 2,
        numberOfOutputs: 0,
        channelCount: 1,
        channelCountMode: 'explicit'
      })
      capture.port.onmessage = onChunk

      await window.api.startRecording()
      session = { streams, context }
      context.createMediaStreamSource(microphone).connect(capture, 0, 0)
      context.createMediaStreamSource(system).connect(capture, 0, 1)
      update({ status: 'gravando' })
    } catch (error) {
      streams.forEach(stopStream)
      if (context && context.state !== 'closed') await context.close()
      update({ ...IDLE_RECORDER_STATE, error: errorMessage(error) })
    }
  }

  const stop = async (): Promise<void> => {
    if (state.status !== 'gravando' && state.status !== 'pausado') return
    update({ status: 'finalizando', levels: IDLE_RECORDER_STATE.levels })
    try {
      await release()
      const lastResult = await window.api.stopRecording()
      update({ ...IDLE_RECORDER_STATE, lastResult })
    } catch (error) {
      update({ ...IDLE_RECORDER_STATE, error: errorMessage(error) })
    }
  }

  return {
    handle: (command) => {
      if (command === 'iniciar') void start()
      else if (command === 'parar') void stop()
      else if (command === 'pausar' && state.status === 'gravando') {
        update({ status: 'pausado', levels: IDLE_RECORDER_STATE.levels })
      } else if (command === 'retomar' && state.status === 'pausado') {
        update({ status: 'gravando' })
      } else if (command === 'mutar' || command === 'desmutar') {
        if (state.status === 'gravando' || state.status === 'pausado') {
          update({ micMuted: command === 'mutar' })
        }
      }
    }
  }
}
