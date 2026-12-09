// Compara duas versões do transcritor nas mesmas gravações: quantas linhas, quantas com 1 ou 2
// palavras, quantas parecem em outro idioma e quantas palavras no total (para ver se algo se
// perdeu). A detecção de idioma é por listas de palavras comuns: é um indício, não uma medida.
//
// Uso: node scripts/avaliacao/comparar.cjs <pasta> [--estrangeiras]
// <pasta> tem as subpastas antes/ e depois/ com os JSON gerados pelo rodar.cjs, um por
// gravação, com o mesmo nome. --estrangeiras lista as linhas que parecem em outro idioma.

// Script Node simples, fora do app: as regras de TypeScript do projeto não se aplicam.
/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/explicit-function-return-type */
const fs = require('fs')
const path = require('path')
const dir = path.resolve(process.argv[2] ?? '.')

const PT = new Set(
  (
    'o a os as de do da dos das que e é não um uma para pra com se eu você vc tu ' +
    'isso isto mas tá né sim então aqui lá já vai ele ela nós em no na por como mais muito bem ' +
    'assim agora aí ai foi era tem ter ser estar está estou vou pode fazer só também quando onde ' +
    'porque meu minha teu tua seu sua esse essa este esta tudo nada cara vamos ok pronto pois'
  ).split(' ')
)
const FOREIGN = new Set(
  (
    'the and that we you is it i what yeah like how day this so of to in my ' +
    "just got can do don't it's i'm there here have be are was with for your they me " +
    "je le les est une comment pas vous nous c'est j'en bat te und ich der das nicht"
  ).split(' ')
)

const words = (t) =>
  t
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
const isForeign = (t) => {
  const w = words(t)
  const f = w.filter((x) => FOREIGN.has(x)).length
  const p = w.filter((x) => PT.has(x)).length
  return f > 0 && f >= p
}
const clock = (s) => new Date(s * 1000).toISOString().slice(11, 19)

const ids = fs
  .readdirSync(path.join(dir, 'depois'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.slice(0, -5))
const total = {
  antes: { n: 0, curtos: 0, estr: 0, pal: 0 },
  depois: { n: 0, curtos: 0, estr: 0, pal: 0 }
}

for (const id of ids) {
  console.log(`\n=== ${id}`)
  for (const v of ['antes', 'depois']) {
    const file = path.join(dir, v, `${id}.json`)
    if (!fs.existsSync(file)) {
      console.log(`  ${v}: sem resultado`)
      continue
    }
    const segs = JSON.parse(fs.readFileSync(file, 'utf8'))
    const curtos = segs.filter((s) => words(s.text).length <= 2).length
    const estr = segs.filter((s) => isForeign(s.text))
    const pal = segs.reduce((n, s) => n + words(s.text).length, 0)
    const t = total[v]
    t.n += segs.length
    t.curtos += curtos
    t.estr += estr.length
    t.pal += pal
    console.log(
      `  ${v.padEnd(6)} linhas=${segs.length}  com 1-2 palavras=${curtos} (${Math.round((100 * curtos) / Math.max(1, segs.length))}%)  em outro idioma=${estr.length}  palavras=${pal}`
    )
    if (process.argv.includes('--estrangeiras'))
      for (const s of estr) console.log(`      [${clock(s.start)}] ${s.text.slice(0, 110)}`)
  }
}
console.log('\n=== total')
for (const v of ['antes', 'depois']) {
  const t = total[v]
  console.log(
    `  ${v.padEnd(6)} linhas=${t.n}  com 1-2 palavras=${t.curtos} (${Math.round((100 * t.curtos) / Math.max(1, t.n))}%)  em outro idioma=${t.estr}  palavras=${t.pal}`
  )
}
