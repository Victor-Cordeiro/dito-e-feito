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

/** Entrada do nó de captura de cada trilha. */
const INPUT_INDEX: Record<TrackName, number> = { microfone: 0, sistema: 1 }

/**
 * Depois de um `devicechange`, espera o Windows terminar de trocar os aparelhos padrão antes de
 * reconectar. Um fone Bluetooth costuma disparar vários eventos seguidos.
 */
const DEVICE_CHANGE_DELAY_MS = 1500

/**
 * Silêncio absoluto (todas as amostras em zero) no microfone por este tempo é sinal de aparelho
 * caído ou trocado. Medido em 09/12 em gravações reais: um microfone funcionando nunca passou
 * de 3,6 s em zero; os que caíram ficaram em zero até o fim.
 */
const DEAD_MIC_SECONDS = 5

/** Intervalo mínimo entre duas reconexões disparadas pelo silêncio. */
const SILENCE_RETRY_MS = 30_000

interface Input {
  stream: MediaStream
  source: MediaStreamAudioSourceNode
}

interface CaptureSession {
  context: AudioContext
  capture: AudioWorkletNode
  inputs: Partial<Record<TrackName, Input>>
  /** Desliga os eventos e temporizadores ligados a esta sessão. */
  unwatch: () => void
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

/** Abre a fonte de uma trilha no aparelho padrão do momento. */
function openStream(track: TrackName): Promise<MediaStream> {
  if (track === 'sistema') return getSystemAudio()
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true }, video: false })
}

function isSilent(samples: Float32Array): boolean {
  for (let i = 0; i < samples.length; i++) {
    if (samples[i] !== 0) return false
  }
  return true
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
 * mudança. As duas trilhas passam pelo mesmo nó de áudio, então chegam sempre juntas: pausar,
 * retomar e reconectar um aparelho nunca desalinham uma da outra.
 *
 * Quando o Windows troca o aparelho padrão (um fone conectado no meio da chamada), as fontes
 * abertas no começo passam a entregar silêncio. O gravador reabre as duas no aparelho novo e
 * troca a fonte de cada entrada do nó; a linha do tempo continua correndo durante a troca.
 */
export function createRecorder(publish: (state: RecorderState) => void): Recorder {
  let state = IDLE_RECORDER_STATE
  let session: CaptureSession | null = null
  let silentMicSeconds = 0
  let lastSilenceRetry = 0
  let reconnecting: Promise<void> | null = null
  let reconnectAgain = false

  const update = (patch: Partial<RecorderState>): void => {
    state = { ...state, ...patch }
    publish(state)
  }

  /** Liga uma fonte nova a uma entrada do nó e solta a anterior. */
  const attach = (current: CaptureSession, track: TrackName, stream: MediaStream): void => {
    const previous = current.inputs[track]
    const source = current.context.createMediaStreamSource(stream)
    previous?.source.disconnect()
    source.connect(current.capture, 0, INPUT_INDEX[track])
    current.inputs[track] = { stream, source }
    if (previous) stopStream(previous.stream)

    // Um aparelho desconectado encerra a fonte: reabre no aparelho padrão.
    stream.getAudioTracks().forEach((audioTrack) =>
      audioTrack.addEventListener('ended', () => {
        if (session === current && current.inputs[track]?.stream === stream) void reconnect()
      })
    )
  }

  /** Reabre as duas trilhas no aparelho padrão. Pedidos durante uma reconexão viram mais uma. */
  const reconnect = async (): Promise<void> => {
    if (reconnecting) {
      reconnectAgain = true
      return reconnecting
    }
    const current = session
    if (!current) return

    reconnecting = (async () => {
      for (const track of TRACK_NAMES) {
        try {
          const stream = await openStream(track)
          if (session !== current) {
            stopStream(stream)
            return
          }
          attach(current, track, stream)
        } catch (error) {
          // Fica com a fonte antiga; o silêncio no microfone dispara outra tentativa depois.
          console.warn(`Não foi possível reconectar a trilha ${track}:`, error)
        }
      }
      // O contador de silêncio não zera aqui: se o aparelho novo também estiver mudo, o aviso
      // continua na tela. Ele zera sozinho no primeiro som que chegar.
    })()

    try {
      await reconnecting
    } finally {
      reconnecting = null
    }
    if (reconnectAgain) {
      reconnectAgain = false
      await reconnect()
    }
  }

  const watchDevices = (): (() => void) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onDeviceChange = (): void => {
      clearTimeout(timer)
      timer = setTimeout(() => void reconnect(), DEVICE_CHANGE_DELAY_MS)
    }
    navigator.mediaDevices.addEventListener('devicechange', onDeviceChange)
    return () => {
      clearTimeout(timer)
      navigator.mediaDevices.removeEventListener('devicechange', onDeviceChange)
    }
  }

  const release = async (): Promise<void> => {
    const current = session
    session = null
    if (!current) return
    current.unwatch()
    for (const input of Object.values(current.inputs)) stopStream(input.stream)
    if (current.context.state !== 'closed') await current.context.close()
  }

  /** Conta o silêncio absoluto do microfone e reconecta se ele parecer caído. */
  const watchMicrophone = (samples: Float32Array, seconds: number): boolean => {
    silentMicSeconds = isSilent(samples) ? silentMicSeconds + seconds : 0
    const dead = silentMicSeconds >= DEAD_MIC_SECONDS
    if (dead && Date.now() - lastSilenceRetry >= SILENCE_RETRY_MS) {
      lastSilenceRetry = Date.now()
      void reconnect()
    }
    return dead
  }

  const onChunk = (event: MessageEvent<Record<TrackName, Float32Array>>): void => {
    // Em pausa o áudio continua chegando, mas é descartado.
    if (state.status !== 'gravando') return

    const seconds = event.data.microfone.length / RECORDING_SAMPLE_RATE
    const micDead = watchMicrophone(event.data.microfone, seconds)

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
    update({
      levels,
      elapsedSeconds: state.elapsedSeconds + seconds,
      micSilent: micDead && !state.micMuted
    })
  }

  const start = async (): Promise<void> => {
    if (state.status !== 'parado') return
    update({ ...IDLE_RECORDER_STATE, status: 'iniciando' })
    silentMicSeconds = 0
    lastSilenceRetry = 0

    const streams: Partial<Record<TrackName, MediaStream>> = {}
    let context: AudioContext | null = null
    try {
      streams.microfone = await openStream('microfone')
      streams.sistema = await openStream('sistema')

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
      const current: CaptureSession = { context, capture, inputs: {}, unwatch: () => {} }
      session = current
      attach(current, 'microfone', streams.microfone)
      attach(current, 'sistema', streams.sistema)
      current.unwatch = watchDevices()
      update({ status: 'gravando' })
    } catch (error) {
      Object.values(streams).forEach(stopStream)
      if (context && context.state !== 'closed') await context.close()
      update({ ...IDLE_RECORDER_STATE, error: errorMessage(error) })
    }
  }

  const stop = async (): Promise<void> => {
    if (state.status !== 'gravando' && state.status !== 'pausado') return
    update({ status: 'finalizando', levels: IDLE_RECORDER_STATE.levels, micSilent: false })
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
        update({ status: 'pausado', levels: IDLE_RECORDER_STATE.levels, micSilent: false })
      } else if (command === 'retomar' && state.status === 'pausado') {
        silentMicSeconds = 0
        update({ status: 'gravando' })
      } else if (command === 'mutar' || command === 'desmutar') {
        if (state.status === 'gravando' || state.status === 'pausado') {
          update({ micMuted: command === 'mutar', micSilent: false })
        }
      }
    }
  }
}
