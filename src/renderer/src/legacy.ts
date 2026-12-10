/**
 * Leitura das transcrições antigas em .md (antes do .txt). Elas têm um cabeçalho com id, data e
 * motor, títulos em Markdown e uma fala por linha: `**[00:01:23] Outros:** texto`.
 * Aqui viram falas como as das reuniões novas, sem o cabeçalho.
 */
export interface LegacyTurn {
  speaker: string
  start: number
  text: string
}

const TURN = /^\*\*\[(\d+):(\d\d):(\d\d)\]\s*([^:*]+?):\*\*\s*(.*)$/

export function parseLegacy(text: string): LegacyTurn[] {
  const lines = text.split(/\r?\n/)
  let i = 0
  // Cabeçalho entre dois `---` no começo do arquivo.
  if (lines[0]?.trim() === '---') {
    i = lines.findIndex((line, n) => n > 0 && line.trim() === '---') + 1
  }
  const turns: LegacyTurn[] = []
  for (; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line || line.startsWith('#')) continue
    const match = TURN.exec(line)
    if (match) {
      const [, h, m, s, speaker, rest] = match
      turns.push({ speaker: speaker.trim(), start: +h * 3600 + +m * 60 + +s, text: rest })
    } else if (turns.length > 0) {
      turns[turns.length - 1].text += ` ${line}`
    } else {
      turns.push({ speaker: '', start: 0, text: line })
    }
  }
  return turns.filter((turn) => turn.text.trim())
}
