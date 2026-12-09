/** Uma reunião salva na pasta de dados: um arquivo Markdown por reunião. */
export interface MeetingFile {
  fileName: string
  path: string
  /** Data da última modificação, em ISO 8601. */
  modifiedAt: string
}

/**
 * As duas trilhas de uma gravação. O microfone é sempre o usuário; o sistema é tudo o que o
 * computador está tocando, ou seja, os outros participantes da chamada.
 */
export type TrackName = 'microfone' | 'sistema'

export const TRACK_NAMES: readonly TrackName[] = ['microfone', 'sistema']

/** Taxa de amostragem das gravações: 16 kHz mono é o que os modelos de fala esperam. */
export const RECORDING_SAMPLE_RATE = 16000

export interface RecordingInfo {
  /** Identificador da gravação, que também é o nome da pasta (ex.: 2026-11-12_15-30-05). */
  id: string
  dir: string
}

export interface RecordingResult extends RecordingInfo {
  durationSeconds: number
  files: Record<TrackName, string>
}

export type RecorderStatus = 'parado' | 'iniciando' | 'gravando' | 'pausado' | 'finalizando'

export type RecorderCommand = 'iniciar' | 'pausar' | 'retomar' | 'parar'

/**
 * Estado do gravador. Quem grava é a janela do botão flutuante, que fica viva enquanto o app
 * roda; as outras janelas só acompanham este estado e enviam comandos.
 */
export interface RecorderState {
  status: RecorderStatus
  /** Tempo já gravado, sem contar as pausas. */
  elapsedSeconds: number
  /** Nível RMS (0 a 1) de cada trilha no último bloco de áudio. */
  levels: Record<TrackName, number>
  error: string | null
  lastResult: RecordingResult | null
}

export const IDLE_RECORDER_STATE: RecorderState = {
  status: 'parado',
  elapsedSeconds: 0,
  levels: { microfone: 0, sistema: 0 },
  error: null,
  lastResult: null
}

/** Uma gravação guardada em disco, transcrita ou não. */
export interface RecordingSummary {
  id: string
  durationSeconds: number
  /** Verdadeiro quando já existe o Markdown da reunião correspondente. */
  transcribed: boolean
}

/** Um trecho de fala transcrito. Os tempos são segundos desde o início da gravação. */
export interface TranscriptSegment {
  track: TrackName
  start: number
  end: number
  text: string
}

export interface ModelStatus {
  name: string
  installed: boolean
  /** Tamanho total do download, em bytes. */
  downloadBytes: number
}

export interface DownloadProgress {
  receivedBytes: number
  totalBytes: number
}

/** Uma gravação na fila de transcrição. As gravações são transcritas uma de cada vez. */
export interface TranscriptionJobStatus {
  id: string
  state: 'na-fila' | 'transcrevendo'
  /** De 0 a 1. */
  fraction: number
}

export interface TranscriptionFailure {
  id: string
  message: string
}

/** Cancela a inscrição feita por um `on...`. */
export type Unsubscribe = () => void

/** API que o preload expõe para a interface em `window.api`. */
export interface DitoApi {
  getDataDir: () => Promise<string>
  listMeetings: () => Promise<MeetingFile[]>
  openMeeting: (fileName: string) => Promise<void>
  openDataDir: () => Promise<void>

  getRecorderState: () => Promise<RecorderState>
  onRecorderState: (listener: (state: RecorderState) => void) => Unsubscribe
  /** Pede ao gravador para iniciar, pausar, retomar ou parar. Funciona de qualquer janela. */
  sendRecorderCommand: (command: RecorderCommand) => Promise<void>
  /** Avisa quando a lista de gravações ou de reuniões mudou. */
  onLibraryChanged: (listener: () => void) => Unsubscribe
  openMainWindow: () => Promise<void>

  // Usados só pela janela que grava (o botão flutuante).
  onRecorderCommand: (listener: (command: RecorderCommand) => void) => Unsubscribe
  publishRecorderState: (state: RecorderState) => void
  startRecording: () => Promise<RecordingInfo>
  /** Envia um bloco de áudio PCM de 16 bits (little-endian, mono) de uma trilha. */
  sendAudioChunk: (track: TrackName, pcm: ArrayBuffer) => void
  stopRecording: () => Promise<RecordingResult>

  listRecordings: () => Promise<RecordingSummary[]>
  openRecordingDir: (id: string) => Promise<void>

  getModelStatus: () => Promise<ModelStatus>
  downloadModel: () => Promise<void>
  onModelDownloadProgress: (listener: (progress: DownloadProgress) => void) => Unsubscribe

  /**
   * Põe gravações na fila de transcrição; cada uma vira uma reunião em Markdown. Gravações
   * novas entram sozinhas na fila quando a gravação para.
   */
  queueTranscriptions: (ids: string[]) => Promise<void>
  getTranscriptionQueue: () => Promise<TranscriptionJobStatus[]>
  onTranscriptionQueue: (listener: (queue: TranscriptionJobStatus[]) => void) => Unsubscribe
  onTranscriptionFailed: (listener: (failure: TranscriptionFailure) => void) => Unsubscribe
}
