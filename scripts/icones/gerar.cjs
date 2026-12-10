// Gera os ícones do app a partir de scripts/icones/logo.svg: resources/icon.png (janela e ícone
// ao lado do relógio), build/icon.png e build/icon.ico (atalho e instalador).
// Uso: npm run icones

// Script do Electron fora do app: as regras de TypeScript do projeto não se aplicam.
/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/explicit-function-return-type */
const { app, BrowserWindow } = require('electron')
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..', '..')
const svg = fs.readFileSync(path.join(__dirname, 'logo.svg'), 'utf8')
const ICO_SIZES = [16, 20, 24, 32, 40, 48, 64, 128, 256]
const PNG_SIZE = 512

/** Arquivo .ico com as imagens em PNG dentro (aceito desde o Windows Vista). */
function buildIco(images) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  const entries = []
  let offset = 6 + 16 * images.length
  for (const { size, png } of images) {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(size >= 256 ? 0 : size, 0)
    entry.writeUInt8(size >= 256 ? 0 : size, 1)
    entry.writeUInt8(0, 2)
    entry.writeUInt8(0, 3)
    entry.writeUInt16LE(1, 4)
    entry.writeUInt16LE(32, 6)
    entry.writeUInt32LE(png.length, 8)
    entry.writeUInt32LE(offset, 12)
    offset += png.length
    entries.push(entry)
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)])
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false })
  await win.loadURL('about:blank')

  const render = async (size) => {
    const sized = svg.replace('<svg ', `<svg width="${size}" height="${size}" `)
    const source = `data:image/svg+xml;base64,${Buffer.from(sized).toString('base64')}`
    const base64 = await win.webContents.executeJavaScript(`new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = ${size}
        const g = canvas.getContext('2d')
        g.imageSmoothingQuality = 'high'
        g.drawImage(img, 0, 0, ${size}, ${size})
        resolve(canvas.toDataURL('image/png').split(',')[1])
      }
      img.onerror = () => reject(new Error('SVG invalido'))
      img.src = ${JSON.stringify(source)}
    })`)
    return Buffer.from(base64, 'base64')
  }

  const big = await render(PNG_SIZE)
  fs.writeFileSync(path.join(root, 'resources', 'icon.png'), big)
  fs.writeFileSync(path.join(root, 'build', 'icon.png'), big)

  const images = []
  for (const size of ICO_SIZES) images.push({ size, png: await render(size) })
  fs.writeFileSync(path.join(root, 'build', 'icon.ico'), buildIco(images))

  console.log('Icones gerados: resources/icon.png, build/icon.png, build/icon.ico')
  app.quit()
})
