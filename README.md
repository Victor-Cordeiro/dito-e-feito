# Dito e Feito

App desktop que transcreve qualquer reunião (Discord, Google Meet, Zoom, Teams, o que estiver
tocando no computador), identifica quem falou, salva tudo em arquivos locais e transforma o que
foi dito em tarefas.

**Estado atual:** o app grava o microfone e o som do computador em duas trilhas, transcreve as
gravações localmente e salva cada reunião em Markdown, com as falas marcadas como "Eu" ou
"Outros". A separação dos outros participantes por voz e o agente de tarefas ainda não existem.

## Como usar

- **Botão flutuante** — uma pílula pequena, sempre por cima das outras janelas, com gravar,
  pausar, retomar e parar. Arraste para onde quiser; a posição fica salva. É ela que grava, então
  a gravação continua mesmo com a janela principal fechada.
- **Janela principal** — mostra as gravações e as reuniões transcritas, e tem os mesmos
  controles de gravação.
- **Ícone ao lado do relógio** — o app continua rodando ali depois de fechar a janela principal.
  O menu do ícone abre a janela, mostra ou esconde o botão flutuante e encerra o app ("Sair").
- **Atalho na Área de Trabalho** — `npm run atalho` cria o atalho "Dito e Feito". Enquanto não
  existe instalador, ele abre a versão compilada em `out/`; depois de mudar o código, rode
  `npm run build` para o atalho abrir a versão nova.

Pausar descarta o áudio das duas trilhas ao mesmo tempo, então elas continuam alinhadas. O
microfone segue aberto durante a pausa, só não é gravado.

## Como funciona (desenho)

1. **Captura** — o app grava duas trilhas separadas: o microfone (você) e o áudio de saída do
   sistema (os outros). Por isso funciona com qualquer aplicativo de chamada, sem bot na reunião.
2. **Transcrição local** — depois da chamada, um modelo de fala roda na própria máquina. Nenhum
   áudio sai do computador.
3. **Quem falou** — a trilha do microfone é sempre você. Na trilha dos outros, a separação por
   voz distingue os falantes e você dá nome a cada um ao final.
4. **Arquivos** — cada reunião vira um arquivo Markdown em `Documentos/Dito e Feito/reunioes/`.
   Não há banco de dados nem servidor.
5. **Tarefas** — um modelo de linguagem lê a transcrição e propõe tarefas, cada uma com a frase
   que a originou. Você aprova antes de qualquer coisa ser criada.

## Tecnologias

| Camada                | Escolha                                                     | Situação                     |
| --------------------- | ----------------------------------------------------------- | ---------------------------- |
| App                   | Electron + TypeScript + React (electron-vite)               | Em uso                       |
| Instalador            | electron-builder (NSIS no Windows)                          | Configurado, ainda não usado |
| Captura de áudio      | `getUserMedia` (microfone) + loopback do Electron (sistema) | Em uso (só Windows)          |
| Transcrição           | sherpa-onnx com Parakeet TDT 0.6b v3 (CPU) e Silero VAD     | Em uso                       |
| Separação de falantes | sherpa-onnx                                                 | A validar                    |
| Armazenamento         | Markdown com frontmatter YAML, em pasta local               | Em uso                       |
| Tarefas               | Claude, com saída estruturada                               | A implementar                |

Não há hospedagem: o app roda inteiro na máquina de quem usa. Para distribuir a colegas, o
instalador pode ser publicado nas Releases deste repositório.

## Roteiro

- [x] Base do app (janela, ponte entre interface e processo principal, pasta de dados)
- [x] Gravar microfone e áudio do sistema em duas trilhas
- [x] Transcrever localmente e salvar a reunião em Markdown
- [x] Botão flutuante com pausar e retomar, ícone ao lado do relógio e atalho na Área de Trabalho
- [ ] Separar e nomear falantes
- [ ] Glossário de nomes próprios (projetos, clientes, pessoas) para corrigir a transcrição
- [ ] Extrair tarefas com citação da transcrição e fila de aprovação
- [ ] Identificar o projeto de cada reunião
- [ ] Criar tarefas em ferramentas externas
- [ ] Instalador e atualização automática para colegas

## Onde ficam os arquivos

| O quê                                        | Onde                                            | Por quê                                                                              |
| -------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------ |
| Reuniões transcritas (Markdown)              | `Documentos/Dito e Feito/reunioes/`             | Fáceis de achar, abrir e versionar                                                   |
| Áudio bruto (`microfone.wav`, `sistema.wav`) | `%APPDATA%/dito-e-feito/gravacoes/<data_hora>/` | Fora de pastas sincronizadas com a nuvem: a voz dos participantes não sai da máquina |

| Modelo de fala (671 MB) | `%APPDATA%/dito-e-feito/modelos/` | Baixado uma vez pelo app, na primeira transcrição |

O áudio é gravado em WAV mono de 16 kHz, 16 bits (cerca de 115 MB por hora, por trilha), que é
o formato que os modelos de fala esperam. As duas trilhas têm a mesma linha do tempo.

## Transcrição

A gravação entra sozinha na fila de transcrição quando você para de gravar. A fila transcreve uma
gravação por vez, num processo separado, para a janela não travar; "Transcrever pendentes" põe na
fila as gravações antigas que ainda não foram transcritas.

Em cada trilha:

1. Um detector de voz (Silero VAD) separa os trechos com fala.
2. Trechos separados por pausas curtas são juntados em blocos de até 25 s, e um trecho curto não
   fica sozinho quando há outro por perto. Sozinho, um trecho curto dá pouco contexto ao modelo,
   que então "chuta" o idioma.
3. O modelo Parakeet transcreve cada bloco, e frases que são só "hum", "ah" e parecidos saem.
4. As falas das duas trilhas são intercaladas pela hora em que aconteceram, e falas seguidas da
   mesma trilha viram um parágrafo.

Em quatro reuniões reais, o passo 2 baixou as linhas em outro idioma de 29 para 5, sem perder
palavras. `scripts/avaliacao/` tem os scripts usados para comparar duas versões do transcritor
nas mesmas gravações.

- O modelo reconhece português, inglês e outros idiomas europeus sozinho; não há como forçar um
  idioma.
- Nomes próprios e termos de projeto podem sair errados. O glossário do roteiro existe para isso.
- Ao empacotar o instalador, a biblioteca nativa (`sherpa-onnx-node` e `sherpa-onnx-win-x64`)
  precisa ficar fora do arquivo `asar`. Isso ainda não foi configurado.

## Pesquisa

As escolhas acima vêm da pesquisa em [docs/pesquisa/relatorio.md](docs/pesquisa/relatorio.md),
com as notas por tema em `docs/pesquisa/notas/`. Nada ali foi testado na prática; o que precisa
de teste está listado no próprio relatório.

## Consentimento

Gravar uma conversa sem avisar pode ser ilegal dependendo de onde estão os participantes (em
Portugal é crime mesmo para quem participa da conversa). O app deve sempre mostrar que está
gravando e facilitar o aviso aos participantes. Isto é informação geral, não aconselhamento
jurídico.

## Desenvolvimento

Requisitos: Node.js 22 ou mais recente.

```bash
npm install
```

```bash
npm run dev
```

Outros comandos:

| Comando             | O que faz                                              |
| ------------------- | ------------------------------------------------------ |
| `npm run typecheck` | Verifica os tipos do processo principal e da interface |
| `npm run lint`      | Roda o ESLint                                          |
| `npm run build`     | Verifica os tipos e gera o app em `out/`               |
| `npm run build:win` | Gera o instalador para Windows em `dist/`              |

## Estrutura

```
src/
  main/      processo principal do Electron (janela, arquivos, IPC)
  preload/   ponte segura entre o processo principal e a interface
  renderer/  interface em React
  shared/    tipos usados pelos dois lados
```
