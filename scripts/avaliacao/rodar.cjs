// Roda um transcritor compilado fora do app, simulando o canal do Electron, e grava os trechos
// num JSON. Serve para comparar versões nas gravações reais sem mexer nas reuniões salvas.
//
// Uso: node scripts/avaliacao/rodar.cjs <worker> <pasta da gravacao> <saida.json>
//
// <worker> é um `out/main/chunks/worker-*.js` depois de `npm run build`. Para guardar uma
// versão antiga, copie esse arquivo com extensão .cjs para outra pasta antes de compilar de
// novo; fora do projeto, defina NODE_PATH com a pasta node_modules do projeto para ele achar
// o sherpa-onnx-node. Usa o modelo baixado em %APPDATA%/dito-e-feito/modelos.

// Script Node simples, fora do app: as regras de TypeScript do projeto não se aplicam.
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs')
const path = require('path')

const [worker, recDir, out] = process.argv.slice(2)
const models = path.join(process.env.APPDATA, 'dito-e-feito', 'modelos')
const parakeet = path.join(models, 'parakeet-tdt-0.6b-v3-int8')

const job = {
  tracks: {
    microfone: path.join(recDir, 'microfone.wav'),
    sistema: path.join(recDir, 'sistema.wav')
  },
  model: {
    encoder: path.join(parakeet, 'encoder.int8.onnx'),
    decoder: path.join(parakeet, 'decoder.int8.onnx'),
    joiner: path.join(parakeet, 'joiner.int8.onnx'),
    tokens: path.join(parakeet, 'tokens.txt'),
    vad: path.join(models, 'silero_vad.onnx')
  },
  // Separação de vozes, se os modelos estiverem baixados (transcritores antigos ignoram).
  voices: fs.existsSync(path.join(models, 'pyannote-segmentation-3-0', 'model.onnx'))
    ? {
        segmentation: path.join(models, 'pyannote-segmentation-3-0', 'model.onnx'),
        embedding: path.join(models, '3dspeaker_speech_campplus_sv_en_voxceleb_16k.onnx')
      }
    : null,
  team: [],
  numThreads: 4
}

const started = Date.now()
process.parentPort = {
  postMessage(msg) {
    if (msg.type === 'done') {
      fs.writeFileSync(out, JSON.stringify(msg.segments))
      console.log(
        `${path.basename(recDir)}: ${msg.segments.length} trechos em ${((Date.now() - started) / 1000).toFixed(0)} s`
      )
    } else if (msg.type === 'error') {
      console.log(`${path.basename(recDir)}: ERRO ${msg.message}`)
      process.exitCode = 1
    }
  },
  once(_event, callback) {
    setImmediate(() => callback({ data: job }))
  }
}

require(path.resolve(worker))
