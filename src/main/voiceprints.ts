// Impressões de voz: vetores que o modelo de voz (CAM++) calcula a partir de alguns segundos de
// fala. Duas falas da mesma pessoa dão vetores parecidos. Usado tanto no processo que transcreve
// quanto no principal, então não pode depender do Electron.

/**
 * Semelhança mínima para dizer que duas vozes são da mesma pessoa. Medido em 09/12/2026 em
 * reuniões reais: a mesma pessoa em reuniões diferentes deu de 0,78 a 0,94; pessoas
 * diferentes, no máximo 0,55.
 */
export const SAME_PERSON_SIMILARITY = 0.65

/** Quantas amostras de voz guardar por pessoa; as mais antigas saem primeiro. */
export const MAX_VOICEPRINTS_PER_PERSON = 10

export type Voiceprint = number[]

export interface TeamVoice {
  id: string
  voiceprints: Voiceprint[]
}

/** Deixa o vetor com comprimento 1, para a semelhança ser só o produto escalar. */
export function normalize(vector: ArrayLike<number>): Voiceprint {
  let norm = 0
  for (let i = 0; i < vector.length; i++) norm += vector[i] * vector[i]
  norm = Math.sqrt(norm) || 1
  return Array.from(vector, (value) => value / norm)
}

/** Semelhança de cosseno entre dois vetores normalizados: 1 é a mesma voz. */
export function similarity(a: Voiceprint, b: Voiceprint): number {
  let dot = 0
  const length = Math.min(a.length, b.length)
  for (let i = 0; i < length; i++) dot += a[i] * b[i]
  return dot
}

/** Média ponderada de duas impressões de voz, já normalizada. */
export function blend(a: Voiceprint, weightA: number, b: Voiceprint, weightB: number): Voiceprint {
  return normalize(a.map((value, i) => value * weightA + b[i] * weightB))
}

/** A pessoa da equipe com a voz mais parecida, se passar do limite de "mesma pessoa". */
export function findPerson(
  voiceprint: Voiceprint,
  team: TeamVoice[]
): { id: string; similarity: number } | null {
  let best: { id: string; similarity: number } | null = null
  for (const person of team) {
    for (const sample of person.voiceprints) {
      const score = similarity(voiceprint, sample)
      if (score >= SAME_PERSON_SIMILARITY && (!best || score > best.similarity)) {
        best = { id: person.id, similarity: score }
      }
    }
  }
  return best
}
