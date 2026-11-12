# Dito e Feito

App desktop que transcreve qualquer reunião (Discord, Google Meet, Zoom, Teams, o que estiver
tocando no computador), identifica quem falou, salva tudo em arquivos locais e transforma o que
foi dito em tarefas.

**Estado atual:** base do projeto. O app abre, cria a pasta de dados e lista as reuniões salvas.
A captura de áudio, a transcrição e o agente de tarefas ainda não existem.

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

| Camada                | Escolha                                                     | Situação                          |
| --------------------- | ----------------------------------------------------------- | --------------------------------- |
| App                   | Electron + TypeScript + React (electron-vite)               | Em uso                            |
| Instalador            | electron-builder (NSIS no Windows)                          | Configurado, ainda não usado      |
| Captura de áudio      | `getUserMedia` (microfone) + loopback do Electron (sistema) | A implementar                     |
| Transcrição           | Modelo local: Whisper large-v3-turbo ou Parakeet v3         | A decidir com teste em áudio real |
| Separação de falantes | sherpa-onnx                                                 | A validar                         |
| Armazenamento         | Markdown com frontmatter YAML, em pasta local               | Pasta criada; formato a definir   |
| Tarefas               | Claude, com saída estruturada                               | A implementar                     |

Não há hospedagem: o app roda inteiro na máquina de quem usa. Para distribuir a colegas, o
instalador pode ser publicado nas Releases deste repositório.

## Roteiro

- [x] Base do app (janela, ponte entre interface e processo principal, pasta de dados)
- [ ] Gravar microfone e áudio do sistema em duas trilhas
- [ ] Transcrever localmente e salvar a reunião em Markdown
- [ ] Separar e nomear falantes
- [ ] Extrair tarefas com citação da transcrição e fila de aprovação
- [ ] Identificar o projeto de cada reunião
- [ ] Criar tarefas em ferramentas externas
- [ ] Instalador e atualização automática para colegas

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
