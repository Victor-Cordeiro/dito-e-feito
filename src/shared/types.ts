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

export type RecorderCommand = 'iniciar' | 'pausar' | 'retomar' | 'parar' | 'mutar' | 'desmutar'

/**
 * Estado do gravador. Quem grava é a janela do botão flutuante, que fica viva enquanto o app
 * roda; as outras janelas só acompanham este estado e enviam comandos.
 */
export interface RecorderState {
  status: RecorderStatus
  /** Tempo já gravado, sem contar as pausas. */
  elapsedSeconds: number
  /** Microfone no mudo: a trilha do usuário grava silêncio, a dos outros continua. */
  micMuted: boolean
  /**
   * O microfone entrega silêncio absoluto há alguns segundos sem estar no mudo: o aparelho caiu
   * ou foi trocado. O gravador tenta reconectar sozinho; a interface avisa enquanto durar.
   */
  micSilent: boolean
  /** Nível RMS (0 a 1) de cada trilha no último bloco de áudio. */
  levels: Record<TrackName, number>
  error: string | null
  lastResult: RecordingResult | null
}

export const IDLE_RECORDER_STATE: RecorderState = {
  status: 'parado',
  elapsedSeconds: 0,
  micMuted: false,
  micSilent: false,
  levels: { microfone: 0, sistema: 0 },
  error: null,
  lastResult: null
}

/**
 * Quem falou um trecho: `eu` (microfone), `v1`, `v2`... (vozes separadas na trilha dos outros)
 * ou `outros` (quando as vozes não foram separadas).
 */
export type SpeakerKey = string

/** Um trecho de fala transcrito. Os tempos são segundos desde o início da gravação. */
export interface TranscriptSegment {
  track: TrackName
  speaker: SpeakerKey
  start: number
  end: number
  text: string
}

/**
 * Como uma voz foi identificada: o próprio usuário, uma pessoa da equipe (com a voz guardada),
 * um nome dado à mão sem guardar a voz, ou ninguém ainda ("Pessoa 1").
 */
export type SpeakerKind = 'eu' | 'equipe' | 'nomeado' | 'desconhecido'

export interface MeetingSpeaker {
  key: SpeakerKey
  /** Nome mostrado na transcrição. */
  label: string
  kind: SpeakerKind
  personId: string | null
  /** Verdadeiro quando o app reconheceu a pessoa sozinho, pela voz. */
  recognized: boolean
  /** Tempo de fala, em segundos. */
  seconds: number
  /** Dá para nomear (e guardar a voz de) quem fala por esta voz. */
  canSaveVoice: boolean
}

/** Uma reunião na lista: a gravação e, se já existir, a transcrição. */
export interface MeetingSummary {
  id: string
  /** Nome dado à mão ou gerado pelo Claude; nulo mostra só a data. */
  title: string | null
  durationSeconds: number | null
  hasRecording: boolean
  /** Arquivo da transcrição (.txt, ou .md nas reuniões antigas); nulo se não foi transcrita. */
  fileName: string | null
  participants: string[]
  /** Vozes que ainda não têm nome. */
  unknownVoices: number
}

export interface MeetingDetail extends MeetingSummary {
  speakers: MeetingSpeaker[]
  segments: TranscriptSegment[]
  /** Texto das reuniões transcritas antes da separação de vozes, que não têm os dados acima. */
  legacyText: string | null
}

/** Uma reunião em que o assunto procurado foi dito. */
export interface MeetingMatch {
  id: string
  /** Trecho da primeira fala que menciona o assunto. */
  snippet: string
  /** Quantas falas mencionam o assunto. */
  matches: number
}

/** O que fazer com uma voz de uma reunião. */
export type SpeakerAssignment =
  | { type: 'membro'; personId: string }
  | { type: 'novo-membro'; name: string; consent: true }
  | { type: 'nome'; name: string }
  | { type: 'desconhecido' }

export interface TeamMember {
  id: string
  name: string
  /** Quantas amostras de voz estão guardadas. Zero: ainda não dá para reconhecer a pessoa. */
  voiceSamples: number
  /** Quando o usuário confirmou que a pessoa concordou em ter a voz guardada. */
  consentAt: string | null
}

export interface TeamState {
  /** Como o usuário aparece nas transcrições. */
  selfName: string
  members: TeamMember[]
}

export interface ModelStatus {
  /** Modelo de fala, obrigatório para transcrever. */
  installed: boolean
  /** Modelos de voz, para separar quem fala e reconhecer a equipe. */
  voicesInstalled: boolean
  /** Quanto falta baixar, em bytes. */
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
/** O que a tela Configurações mostra e altera. */
export interface AppSettings {
  /** Pôr a gravação na fila de transcrição assim que ela para. */
  autoTranscribe: boolean
  /** Pedir ao Claude Code um nome para a reunião logo depois de transcrever. */
  autoTitle: boolean
  /** Abrir junto com o Windows. Nulo fora do app instalado, onde não faz sentido. */
  openAtLogin: boolean | null
  version: string
  /** Onde ficam os .txt (Documentos). */
  transcriptsDir: string
  /** Onde ficam áudio, vozes, equipe e modelos (fora da nuvem). */
  appDataDir: string
}

export type SettingsPatch = Partial<Pick<AppSettings, 'autoTranscribe' | 'autoTitle'>> & {
  openAtLogin?: boolean
}

export interface ClaudeStatus {
  installed: boolean
  /** Nulo quando não deu para saber. */
  loggedIn: boolean | null
}

export interface DitoApi {
  getDataDir: () => Promise<string>
  openDataDir: () => Promise<void>
  openAppDataDir: () => Promise<void>
  getSettings: () => Promise<AppSettings>
  updateSettings: (patch: SettingsPatch) => Promise<AppSettings>
  getClaudeStatus: () => Promise<ClaudeStatus>
  openClaudeLogin: () => Promise<void>

  getRecorderState: () => Promise<RecorderState>
  onRecorderState: (listener: (state: RecorderState) => void) => Unsubscribe
  /** Pede ao gravador para iniciar, pausar, mutar etc. Funciona de qualquer janela. */
  sendRecorderCommand: (command: RecorderCommand) => Promise<void>
  /** Avisa quando reuniões, gravações ou a equipe mudaram. */
  onLibraryChanged: (listener: () => void) => Unsubscribe
  openMainWindow: () => Promise<void>
  /** Botão flutuante na tela. Escondido, o app continua no ícone ao lado do relógio. */
  getWidgetVisible: () => Promise<boolean>
  setWidgetVisible: (visible: boolean) => Promise<void>
  onWidgetVisibility: (listener: (visible: boolean) => void) => Unsubscribe

  // Usados só pela janela que grava (o botão flutuante).
  /** Arraste do botão flutuante: a posição é calculada no processo principal, pelo cursor. */
  dragWidget: (phase: 'inicio' | 'movendo' | 'fim') => void
  /** A janela do botão flutuante acompanha a largura da pílula, que muda com o estado. */
  resizeWidget: (width: number) => void
  onRecorderCommand: (listener: (command: RecorderCommand) => void) => Unsubscribe
  publishRecorderState: (state: RecorderState) => void
  startRecording: () => Promise<RecordingInfo>
  /** Envia um bloco de áudio PCM de 16 bits (little-endian, mono) de uma trilha. */
  sendAudioChunk: (track: TrackName, pcm: ArrayBuffer) => void
  stopRecording: () => Promise<RecordingResult>

  listMeetings: () => Promise<MeetingSummary[]>
  getMeeting: (id: string) => Promise<MeetingDetail>
  /** Reuniões em que o assunto foi dito, com o trecho. Precisa de 2 letras ou mais. */
  searchMeetings: (query: string) => Promise<MeetingMatch[]>
  openMeetingFile: (id: string) => Promise<void>
  openRecordingDir: (id: string) => Promise<void>
  assignSpeaker: (id: string, speaker: SpeakerKey, assignment: SpeakerAssignment) => Promise<void>
  /** Nome vazio volta a mostrar só a data. */
  renameMeeting: (id: string, title: string) => Promise<void>
  /** Pede ao Claude Code do computador um nome pelo que foi falado. */
  generateMeetingTitle: (id: string) => Promise<void>
  /** Manda áudio, dados e transcrição para a Lixeira do Windows. */
  deleteMeeting: (id: string) => Promise<void>

  getTeam: () => Promise<TeamState>
  setSelfName: (name: string) => Promise<void>
  addTeamMember: (name: string, consent: true) => Promise<void>
  renameTeamMember: (id: string, name: string) => Promise<void>
  removeTeamMember: (id: string) => Promise<void>
  forgetTeamVoice: (id: string) => Promise<void>

  getModelStatus: () => Promise<ModelStatus>
  downloadModel: () => Promise<void>
  onModelDownloadProgress: (listener: (progress: DownloadProgress) => void) => Unsubscribe

  /**
   * Põe gravações na fila de transcrição; cada uma vira uma reunião em .txt. Gravações novas
   * entram sozinhas na fila quando a gravação para.
   */
  queueTranscriptions: (ids: string[]) => Promise<void>
  getTranscriptionQueue: () => Promise<TranscriptionJobStatus[]>
  onTranscriptionQueue: (listener: (queue: TranscriptionJobStatus[]) => void) => Unsubscribe
  onTranscriptionFailed: (listener: (failure: TranscriptionFailure) => void) => Unsubscribe
}
