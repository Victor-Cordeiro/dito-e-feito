// Nome da reunião gerado pelo Claude Code instalado no computador do usuário (`claude -p`), com
// o login e o plano dele. A transcrição sai do computador para a Anthropic nesse momento:
// escolha feita em 09/12/2026. Sem ferramentas, sem conectores e numa pasta vazia, para o
// Claude só ler o texto e responder o título.
import { spawn } from 'child_process'
import { existsSync, mkdtempSync, rmSync } from 'fs'
import { homedir, tmpdir } from 'os'
import { join } from 'path'

/** Títulos são uma tarefa simples: o modelo mais leve basta e gasta pouco do plano. */
const MODEL = 'haiku'
const TIMEOUT_MS = 120_000
/** Reuniões muito longas: o começo já costuma dizer o assunto. ~15 mil tokens. */
const MAX_INPUT_CHARS = 60_000
const MAX_TITLE = 80

/**
 * Onde está o executável do Claude Code. `DITO_CLAUDE_EXE` (e `DITO_CLAUDE_PREFIX`, um argumento
 * antes dos demais) existem para os testes apontarem para um Claude de mentira.
 */
function findClaude(): { exe: string; prefix: string[] } | null {
  if (process.env.DITO_CLAUDE_EXE) {
    const prefix = process.env.DITO_CLAUDE_PREFIX ? [process.env.DITO_CLAUDE_PREFIX] : []
    return { exe: process.env.DITO_CLAUDE_EXE, prefix }
  }
  const candidates = [
    join(
      process.env.APPDATA ?? '',
      'npm',
      'node_modules',
      '@anthropic-ai',
      'claude-code',
      'bin',
      'claude.exe'
    ),
    join(homedir(), '.local', 'bin', 'claude.exe')
  ]
  const exe = candidates.find((path) => existsSync(path))
  return exe ? { exe, prefix: [] } : null
}

function buildPrompt(lines: string[]): string {
  let transcript = lines.join('\n')
  if (transcript.length > MAX_INPUT_CHARS) transcript = transcript.slice(0, MAX_INPUT_CHARS)
  return [
    'Leia a transcrição de uma reunião de trabalho abaixo e escreva um título curto para ela, em português do Brasil.',
    'Regras: no máximo 60 caracteres; diga o assunto principal (e o segundo, se couber); sem aspas, sem ponto final, sem data; responda só com o título.',
    '',
    '<transcricao>',
    transcript,
    '</transcricao>'
  ].join('\n')
}

/** Primeira linha da resposta, sem aspas nem ponto final, com tamanho limitado. */
function cleanTitle(answer: string): string {
  const line = answer.trim().split(/\r?\n/)[0] ?? ''
  const clean = line
    .replace(/^título:\s*/i, '')
    .replace(/^["'“”«»]+|["'“”«»]+$/g, '')
    .replace(/[.。]+$/, '')
    .trim()
  return clean.length > MAX_TITLE ? `${clean.slice(0, MAX_TITLE - 1).trimEnd()}…` : clean
}

function friendlyError(message: string): string {
  if (/authenticat|log ?in|oauth|credential/i.test(message)) {
    return 'O Claude Code deste computador não está logado. Abra um terminal, rode "claude auth login" e tente de novo.'
  }
  return `O Claude não conseguiu gerar o nome: ${message}`
}

/**
 * Se o Claude Code está instalado e logado (`claude auth status`), para a tela Configurações.
 * `loggedIn` fica nulo quando não deu para saber (resposta inesperada ou demora).
 */
export function getClaudeStatus(): Promise<{ installed: boolean; loggedIn: boolean | null }> {
  const claude = findClaude()
  if (!claude) return Promise.resolve({ installed: false, loggedIn: false })

  return new Promise((resolve) => {
    const child = spawn(claude.exe, [...claude.prefix, 'auth', 'status'], { windowsHide: true })
    let out = ''
    const timer = setTimeout(() => {
      child.kill()
      resolve({ installed: true, loggedIn: null })
    }, 20_000)
    child.stdout.on('data', (chunk) => (out += chunk))
    child.on('error', () => {
      clearTimeout(timer)
      resolve({ installed: true, loggedIn: null })
    })
    child.on('close', () => {
      clearTimeout(timer)
      try {
        const status = JSON.parse(out) as { loggedIn?: unknown }
        resolve({
          installed: true,
          loggedIn: typeof status.loggedIn === 'boolean' ? status.loggedIn : null
        })
      } catch {
        resolve({ installed: true, loggedIn: null })
      }
    })
  })
}

/**
 * Abre um terminal com `claude auth login` para a própria pessoa entrar com a conta dela. O app
 * nunca vê nem guarda a senha: o login acontece no navegador, pelo Claude Code.
 */
export function openClaudeLogin(): void {
  const claude = findClaude()
  if (!claude) throw new Error('O Claude Code não foi encontrado neste computador.')
  spawn('cmd.exe', ['/c', 'start', '"Claude Code"', 'cmd', '/k', `"${claude.exe}" auth login`], {
    detached: true,
    stdio: 'ignore',
    windowsVerbatimArguments: true
  }).unref()
}

/** Gera um título a partir das falas da reunião ("Nome: texto", uma por linha). */
export function generateTitle(lines: string[]): Promise<string> {
  const claude = findClaude()
  if (!claude) {
    return Promise.reject(
      new Error(
        'O Claude Code não foi encontrado neste computador. Instale e entre com a sua conta.'
      )
    )
  }
  if (lines.length === 0) return Promise.reject(new Error('A reunião não tem falas para resumir.'))

  const cwd = mkdtempSync(join(tmpdir(), 'dito-e-feito-titulo-'))
  const args = [
    ...claude.prefix,
    '-p',
    '--model',
    MODEL,
    '--output-format',
    'json',
    '--tools',
    '',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--disable-slash-commands'
  ]

  return new Promise<string>((resolve, reject) => {
    const child = spawn(claude.exe, args, { cwd, windowsHide: true })
    let out = ''
    let err = ''
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error('O Claude demorou demais para responder.'))
    }, TIMEOUT_MS)

    child.stdout.on('data', (chunk) => (out += chunk))
    child.stderr.on('data', (chunk) => (err += chunk))
    child.on('error', (error) => {
      clearTimeout(timer)
      reject(new Error(friendlyError(error.message)))
    })
    child.on('close', () => {
      clearTimeout(timer)
      try {
        const response = JSON.parse(out) as { result?: string; is_error?: boolean }
        if (response.is_error || !response.result) {
          reject(new Error(friendlyError(response.result || err || 'resposta vazia')))
          return
        }
        const title = cleanTitle(response.result)
        if (title) resolve(title)
        else reject(new Error('O Claude respondeu sem um título.'))
      } catch {
        reject(new Error(friendlyError(err.trim() || out.trim() || 'resposta inválida')))
      }
    })

    child.stdin.end(buildPrompt(lines))
  }).finally(() => rmSync(cwd, { recursive: true, force: true }))
}
