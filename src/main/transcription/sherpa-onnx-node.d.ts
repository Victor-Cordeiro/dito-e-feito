// A biblioteca não publica tipos. Aqui fica só a parte que o app usa.
declare module 'sherpa-onnx-node' {
  export interface Waveform {
    samples: Float32Array
    sampleRate: number
  }

  export interface OfflineRecognizerConfig {
    featConfig?: { sampleRate?: number; featureDim?: number }
    modelConfig?: {
      transducer?: { encoder?: string; decoder?: string; joiner?: string }
      tokens?: string
      numThreads?: number
      provider?: string
      debug?: boolean | number
    }
  }

  export interface OfflineRecognizerResult {
    text: string
    lang: string
    tokens: string[]
    timestamps: number[]
  }

  export class OfflineStream {
    acceptWaveform(waveform: Waveform): void
  }

  export class OfflineRecognizer {
    constructor(config: OfflineRecognizerConfig)
    createStream(): OfflineStream
    decode(stream: OfflineStream): void
    getResult(stream: OfflineStream): OfflineRecognizerResult
  }

  export interface VadConfig {
    sileroVad?: {
      model?: string
      threshold?: number
      minSilenceDuration?: number
      minSpeechDuration?: number
      windowSize?: number
      maxSpeechDuration?: number
    }
    sampleRate?: number
    numThreads?: number
    provider?: string
    debug?: boolean | number
  }

  export interface SpeechSegment {
    /** Posição, em amostras, do início do trecho. */
    start: number
    samples: Float32Array
  }

  export class Vad {
    constructor(config: VadConfig, bufferSizeInSeconds: number)
    acceptWaveform(samples: Float32Array): void
    isEmpty(): boolean
    front(enableExternalBuffer?: boolean): SpeechSegment
    pop(): void
    flush(): void
  }

  export interface SpeakerEmbeddingExtractorConfig {
    model: string
    numThreads?: number
    provider?: string
    debug?: boolean | number
  }

  export interface OfflineSpeakerDiarizationConfig {
    segmentation: {
      pyannote: { model: string }
      numThreads?: number
      provider?: string
      debug?: boolean | number
    }
    embedding: SpeakerEmbeddingExtractorConfig
    /** `numClusters: -1` deixa o número de vozes em aberto e usa `threshold`. */
    clustering: { numClusters: number; threshold: number }
    minDurationOn?: number
    minDurationOff?: number
  }

  /** Um trecho em que uma voz fala; os tempos são em segundos. */
  export interface SpeakerDiarizationSegment {
    start: number
    end: number
    speaker: number
  }

  export class OfflineSpeakerDiarization {
    constructor(config: OfflineSpeakerDiarizationConfig)
    process(samples: Float32Array): SpeakerDiarizationSegment[]
  }

  export class OnlineStream {
    acceptWaveform(waveform: Waveform): void
    inputFinished(): void
  }

  export class SpeakerEmbeddingExtractor {
    constructor(config: SpeakerEmbeddingExtractorConfig)
    readonly dim: number
    createStream(): OnlineStream
    isReady(stream: OnlineStream): boolean
    compute(stream: OnlineStream, enableExternalBuffer?: boolean): Float32Array
  }
}
