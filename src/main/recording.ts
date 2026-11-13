import { mkdir, readdir, stat } from 'fs/promises'
import { join } from 'path'
import {
  RECORDING_SAMPLE_RATE,
  TRACK_NAMES,
  type RecordingInfo,
  type RecordingResult,
  type RecordingSummary,
  type TrackName
} from '../shared/types'
import { meetingFileName } from './meetings'
import { getMeetingsDir, getRecordingsDir } from './storage'
import { WAV_HEADER_BYTES, WavWriter } from './wav'

interface ActiveRecording extends RecordingInfo {
  files: Record<TrackName, string>
  writers: Record<TrackName, WavWriter>
}

let active: ActiveRecording | null = null

const RECORDING_ID = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$/

function newRecordingId(now = new Date()): string {
  const pad = (n: number): string => String(n).padStart(2, '0')
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const time = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`
  return `${date}_${time}`
}

/** Caminho da pasta de uma gravação; rejeita qualquer id fora do formato gerado pelo app. */
export function recordingDir(id: string): string {
  if (!RECORDING_ID.test(id)) throw new Error(`Identificador de gravação inválido: ${id}`)
  return join(getRecordingsDir(), id)
}

function trackFiles(dir: string): Record<TrackName, string> {
  return {
    microfone: join(dir, 'microfone.wav'),
    sistema: join(dir, 'sistema.wav')
  }
}

async function fileSize(path: string): Promise<number | null> {
  return stat(path).then(
    (info) => (info.isFile() ? info.size : null),
    () => null
  )
}

/** Dados de uma gravação já finalizada. Falha se alguma das trilhas não existir. */
export async function getRecording(id: string): Promise<RecordingResult> {
  if (active?.id === id) throw new Error('Esta gravação ainda está em andamento.')

  const dir = recordingDir(id)
  const files = trackFiles(dir)
  const sizes = await Promise.all(TRACK_NAMES.map((track) => fileSize(files[track])))
  if (sizes.some((size) => size === null)) {
    throw new Error(`A gravação ${id} está incompleta: falta o arquivo de uma das trilhas.`)
  }

  const micBytes = Math.max(0, sizes[TRACK_NAMES.indexOf('microfone')]! - WAV_HEADER_BYTES)
  return { id, dir, files, durationSeconds: micBytes / 2 / RECORDING_SAMPLE_RATE }
}

/** Gravações finalizadas, da mais recente para a mais antiga. */
export async function listRecordings(): Promise<RecordingSummary[]> {
  const entries = await readdir(getRecordingsDir(), { withFileTypes: true })
  const ids = entries
    .filter((entry) => entry.isDirectory() && RECORDING_ID.test(entry.name))
    .map((entry) => entry.name)
    .filter((id) => id !== active?.id)
    .sort()
    .reverse()

  const summaries = await Promise.all(
    ids.map(async (id): Promise<RecordingSummary | null> => {
      try {
        const recording = await getRecording(id)
        const meeting = await fileSize(join(getMeetingsDir(), meetingFileName(id)))
        return {
          id,
          durationSeconds: recording.durationSeconds,
          transcribed: meeting !== null
        }
      } catch {
        // Pasta sem as duas trilhas (gravação interrompida ou apagada pela metade): fica de fora.
        return null
      }
    })
  )
  return summaries.filter((summary) => summary !== null)
}

export async function startRecording(): Promise<RecordingInfo> {
  if (active) throw new Error('Já existe uma gravação em andamento.')

  const id = newRecordingId()
  const dir = recordingDir(id)
  await mkdir(dir, { recursive: true })

  const files = trackFiles(dir)
  const writers = {
    microfone: await WavWriter.create(files.microfone, RECORDING_SAMPLE_RATE),
    sistema: await WavWriter.create(files.sistema, RECORDING_SAMPLE_RATE)
  }

  active = { id, dir, files, writers }
  return { id, dir }
}

export function appendAudioChunk(track: unknown, pcm: unknown): void {
  // Blocos que chegam depois do fim da gravação são descartados.
  if (!active) return
  if (!TRACK_NAMES.includes(track as TrackName)) return

  let buffer: Buffer
  if (pcm instanceof ArrayBuffer) {
    buffer = Buffer.from(pcm)
  } else if (ArrayBuffer.isView(pcm)) {
    buffer = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength)
  } else {
    return
  }

  active.writers[track as TrackName].append(buffer)
}

export async function stopRecording(): Promise<RecordingResult> {
  if (!active) throw new Error('Não há gravação em andamento.')

  const { id, dir, files, writers } = active
  active = null

  const results = await Promise.allSettled([writers.microfone.close(), writers.sistema.close()])
  const failed = results.find((r) => r.status === 'rejected')
  if (failed) throw failed.reason

  return { id, dir, files, durationSeconds: writers.microfone.durationSeconds }
}
