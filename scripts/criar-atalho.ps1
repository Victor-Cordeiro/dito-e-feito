# Cria (ou recria) o atalho "Dito e Feito" na Área de Trabalho.
#
# Enquanto não existe instalador, o atalho abre a versão compilada em `out/` usando o Electron
# do próprio projeto. Depois de mudar o código, rode `npm run build` para o atalho abrir a
# versão nova.

$ErrorActionPreference = 'Stop'

$projeto = Split-Path -Parent $PSScriptRoot
$electron = Join-Path $projeto 'node_modules\electron\dist\electron.exe'
$compilado = Join-Path $projeto 'out\main\index.js'

# As mensagens abaixo ficam sem acento de propósito: o PowerShell 5 do Windows lê este arquivo
# em outra codificação e trocaria os caracteres acentuados.
if (-not (Test-Path $electron)) { throw "Electron ausente. Rode 'npm install' primeiro." }
if (-not (Test-Path $compilado)) { throw "App ainda sem build. Rode 'npm run build' primeiro." }

$destino = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Dito e Feito.lnk'

# O Windows guarda o desenho do icone pelo caminho do arquivo e nao percebe quando o arquivo
# muda. Por isso o atalho usa uma copia com o hash no nome: icone novo, caminho novo.
$icone = Join-Path $projeto 'build\icon.ico'
$hash = (Get-FileHash $icone -Algorithm SHA256).Hash.Substring(0, 8).ToLower()
$pastaIcone = Join-Path $projeto '.atalho'
New-Item -ItemType Directory -Force $pastaIcone | Out-Null
Get-ChildItem $pastaIcone -Filter 'icone-*.ico' | Where-Object { $_.Name -ne "icone-$hash.ico" } | Remove-Item
$copia = Join-Path $pastaIcone "icone-$hash.ico"
Copy-Item $icone $copia -Force

$atalho = (New-Object -ComObject WScript.Shell).CreateShortcut($destino)
$atalho.TargetPath = $electron
$atalho.Arguments = "`"$projeto`""
$atalho.WorkingDirectory = $projeto
$atalho.IconLocation = "$copia,0"
$atalho.Description = 'Dito e Feito: grava e transcreve chamadas'
$atalho.Save()

Write-Output "Atalho criado em: $destino"
