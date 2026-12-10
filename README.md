# Dito e Feito

App desktop que transcreve qualquer reunião (Discord, Google Meet, Zoom, Teams, o que estiver
tocando no computador), identifica quem falou, salva tudo em arquivos locais e transforma o que
foi dito em tarefas.

**Estado atual:** o app grava o microfone e o som do computador em duas trilhas, transcreve as
gravações localmente, separa as vozes de quem está do outro lado, reconhece as pessoas da equipe
pela voz e salva cada reunião em `.txt`. O agente de tarefas ainda não existe.

## Instalar (Windows)

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo e do Git.

```powershell
git clone https://github.com/Victor-Cordeiro/dito-e-feito.git
cd dito-e-feito
npm install
npm run build:win
```

O instalador sai em `dist/dito-e-feito-<versão>-setup.exe`. Abra e ele instala só para o seu
usuário (sem pedir administrador), com atalho na Área de Trabalho e no menu Iniciar. Como o
instalador não é assinado, o Windows pode mostrar "O Windows protegeu o computador": clique em
"Mais informações" e depois em "Executar assim mesmo".

Depois de instalar, abra **Configurações** no app:

1. **Modelos de fala e de voz**: clique em Baixar (cerca de 700 MB, uma vez só). Sem isso o app
   grava, mas não transcreve.
2. **Claude Code** (opcional, para o nome automático das reuniões): instale o
   [Claude Code](https://docs.claude.com/pt/docs/claude-code/setup) e clique em Entrar; o login
   é com a sua conta, num terminal que o app abre. Sem ele, as reuniões ficam com a data e a hora.
3. Em **Equipe**, escreva o seu nome e cadastre quem participa das suas reuniões.

Os dados de quem já usava a versão de desenvolvimento continuam valendo: o app instalado usa as
mesmas pastas.

## Como usar

- **Botão flutuante**: uma pílula pequena, sempre por cima das outras janelas, com gravar, mudo,
  pausar, retomar e parar. Arraste segurando em qualquer ponto que não seja botão (a alça de
  pontinhos à esquerda serve para isso); ao soltar, ela fica dentro da tela, acima da barra de
  tarefas, e a posição fica salva. O "x" esconde a pílula, mesmo gravando: a gravação continua.
  Ela volta pelo menu do ícone ao lado do relógio ou pelo botão que aparece ao lado do Gravar na
  janela principal. É ela que grava, então a gravação continua com a janela principal fechada.
- **Janela principal**: três módulos, na barra da esquerda (ou embaixo, com a janela estreita),
  e os controles de gravação no topo.
  - **Início**: atalhos para os módulos, o que está pendente (vozes sem nome, gravações sem
    texto, transcrição em andamento) e as reuniões mais recentes.
  - **Transcrições**: todas as reuniões, agrupadas por dia. A busca procura no nome, nas pessoas
    e no que foi dito, e mostra o trecho; o filtro de data tem atalhos e um período livre. Cada
    linha tem renomear, gerar nome, abrir o arquivo e apagar sem precisar abrir a reunião.
    Aberta, a reunião mostra "Quem falou" e o texto em blocos por pessoa.
  - **Equipe**: as pessoas que aparecem sempre nas reuniões e o seu nome nas transcrições.
- **Ícone ao lado do relógio**: o app continua rodando ali depois de fechar a janela principal.
  O menu do ícone abre a janela, mostra ou esconde o botão flutuante e encerra o app ("Sair").
- **Atalho na Área de Trabalho**: `npm run atalho` cria o atalho "Dito e Feito". Enquanto não
  existe instalador, ele abre a versão compilada em `out/`; depois de mudar o código, rode
  `npm run build` para o atalho abrir a versão nova.

Pausar descarta o áudio das duas trilhas ao mesmo tempo, então elas continuam alinhadas. O mudo
grava silêncio só na trilha do microfone: a sua voz não entra, a dos outros continua.

## Nome da reunião e apagar

Nos ícones de cada linha da lista e no topo da reunião aberta (no celular, no menu "⋯"):

- **Renomear**: dá um nome à reunião. Nome vazio volta a mostrar só a data.
- **Gerar nome com o Claude**: o nome sai do que foi falado. Isso também acontece sozinho logo
  depois de transcrever, se a reunião ainda não tiver nome. Usa o Claude Code instalado no
  computador, com o seu login e o seu plano (modelo mais leve, sem ferramentas); o texto da
  reunião vai para a Anthropic nessa hora. Se o Claude Code não estiver logado, a reunião fica
  só com a data: rode `claude auth login` num terminal uma vez.
- **Apagar reunião**: manda o áudio, os dados das vozes e a transcrição para a Lixeira do
  Windows, de onde dá para recuperar. As vozes já guardadas na Equipe ficam.

O nome aparece na lista, no topo da reunião e na primeira linha do `.txt`; a busca procura por
ele também. O nome do arquivo continua sendo a data e a hora.

## Quem falou

O microfone é sempre você. Na trilha do som do computador, o app separa as vozes e cada uma vira
"Pessoa 1", "Pessoa 2"... até ter nome. Na reunião aberta, em "Quem falou", cada voz tem um menu:

- **alguém da equipe**: a voz é guardada como amostra dessa pessoa. A partir daí o app a
  reconhece sozinho nas próximas reuniões e também nas antigas em que ela aparece sem nome;
- **nova pessoa da equipe**: cria a pessoa (com a confirmação de que ela concordou em ter a voz
  guardada) e faz o mesmo;
- **outra pessoa, sem guardar a voz**: só dá o nome nesta reunião, para clientes, por exemplo.

A impressão de voz é dado biométrico: fica só neste computador, e a tela Equipe apaga a voz de
alguém ou a pessoa inteira.

Limites conhecidos:

- Quem fala menos de 8 s numa reunião não vira uma voz própria: a fala vai para a voz mais
  parecida ou para quem falava perto.
- Na troca de uma pessoa para outra, às vezes uma ou duas palavras ficam com quem falava antes.
- Pessoas falando ao mesmo tempo ficam com uma das vozes.

## Como funciona (desenho)

1. **Captura**: o app grava duas trilhas separadas, o microfone (você) e o áudio de saída do
   sistema (os outros). Por isso funciona com qualquer aplicativo de chamada, sem bot na reunião.
2. **Transcrição local**: depois da chamada, os modelos rodam na própria máquina. Nenhum áudio
   sai do computador.
3. **Quem falou**: separação de vozes na trilha dos outros e reconhecimento pela voz da equipe.
4. **Arquivos**: cada reunião vira um `.txt` em `Documentos/Dito e Feito/reunioes/`. Não há
   banco de dados nem servidor.
5. **Tarefas** (a fazer): um modelo de linguagem lê a transcrição e propõe tarefas, cada uma com
   a frase que a originou. Você aprova antes de qualquer coisa ser criada.

## Tecnologias

| Camada                | Escolha                                                              | Situação                     |
| --------------------- | -------------------------------------------------------------------- | ---------------------------- |
| App                   | Electron + TypeScript + React (electron-vite)                        | Em uso                       |
| Instalador            | electron-builder (NSIS no Windows)                                   | Configurado, ainda não usado |
| Captura de áudio      | `getUserMedia` (microfone) + loopback do Electron (sistema)          | Em uso (só Windows)          |
| Transcrição           | sherpa-onnx com Parakeet TDT 0.6b v3 (CPU) e Silero VAD              | Em uso                       |
| Separação de falantes | sherpa-onnx com pyannote segmentation 3.0 e CAM++ (VoxCeleb)         | Em uso                       |
| Armazenamento         | `.txt` legível em Documentos; dados das vozes em JSON no `%APPDATA%` | Em uso                       |
| Tarefas               | Claude, com saída estruturada                                        | A implementar                |

Não há hospedagem: o app roda inteiro na máquina de quem usa. Para distribuir a colegas, o
instalador pode ser publicado nas Releases deste repositório.

## Roteiro

- [x] Base do app (janela, ponte entre interface e processo principal, pasta de dados)
- [x] Gravar microfone e áudio do sistema em duas trilhas
- [x] Transcrever localmente, com limpeza do texto e fila automática
- [x] Botão flutuante com mudo, pausar e retomar; ícone ao lado do relógio; atalho
- [x] Separar e nomear falantes; reconhecer a equipe pela voz
- [ ] Glossário de nomes próprios (projetos, clientes, pessoas) para corrigir a transcrição
- [ ] Extrair tarefas com citação da transcrição e fila de aprovação
- [ ] Identificar o projeto de cada reunião
- [ ] Criar tarefas em ferramentas externas
- [ ] Instalador e atualização automática para colegas

## Onde ficam os arquivos

| O quê                                        | Onde                                               | Por quê                                                 |
| -------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------- |
| Transcrições (`.txt`; as antigas em `.md`)   | `Documentos/Dito e Feito/reunioes/`                | Fáceis de achar e abrir                                 |
| Áudio bruto (`microfone.wav`, `sistema.wav`) | `%APPDATA%/dito-e-feito/gravacoes/<data_hora>/`    | Fora de pastas sincronizadas com a nuvem                |
| Falas com horário e vozes de cada reunião    | `%APPDATA%/dito-e-feito/reunioes/<data_hora>.json` | O `.txt` é gerado a partir daqui; tem impressões de voz |
| Equipe e amostras de voz                     | `%APPDATA%/dito-e-feito/equipe.json`               | Dado biométrico: fica só neste computador               |
| Nomes das reuniões                           | `%APPDATA%/dito-e-feito/titulos.json`              | Vale também para as reuniões antigas em `.md`           |
| Modelos (fala 671 MB, vozes 36 MB)           | `%APPDATA%/dito-e-feito/modelos/`                  | Baixados uma vez pelo app                               |

O `.txt` é sempre gerado de novo a partir do `.json`: nomear uma voz, renomear alguém ou mudar o
seu nome atualiza o arquivo. Uma edição feita à mão no `.txt` se perde nessas horas.

O áudio é gravado em WAV mono de 16 kHz, 16 bits (cerca de 115 MB por hora, por trilha), que é
o formato que os modelos esperam. As duas trilhas têm a mesma linha do tempo.

## Transcrição

A gravação entra sozinha na fila de transcrição quando você para de gravar. A fila transcreve uma
gravação por vez, num processo separado, para a janela não travar.

1. Na trilha dos outros, a separação de vozes marca quem fala em cada momento.
2. Em cada trilha, um detector de voz (Silero VAD) separa os trechos com fala, e trechos
   separados por pausas curtas são juntados em blocos de até 25 s. Sozinho, um trecho curto dá
   pouco contexto ao modelo, que então "chuta" o idioma.
3. O modelo Parakeet transcreve cada bloco. Cada palavra vem com o horário, e vai para a voz que
   falava naquele instante; frases que são só "hum", "ah" e parecidos saem.
4. As falas das duas trilhas são intercaladas pela hora, e falas seguidas da mesma pessoa viram
   um parágrafo.

A separação de vozes dobra o tempo: uma reunião de 15 minutos leva cerca de 2 minutos.
`scripts/avaliacao/` tem os scripts para comparar duas versões do transcritor nas mesmas
gravações.

- O modelo reconhece português (do Brasil e de Portugal), inglês e outros idiomas europeus
  sozinho; não há como forçar um idioma.
- Nomes próprios e termos de projeto podem sair errados. O glossário do roteiro existe para isso.
- Ao empacotar o instalador, a biblioteca nativa (`sherpa-onnx-node` e `sherpa-onnx-win-x64`)
  precisa ficar fora do arquivo `asar`. Isso ainda não foi configurado.

## Pesquisa

As escolhas acima vêm da pesquisa em [docs/pesquisa/relatorio.md](docs/pesquisa/relatorio.md),
com as notas por tema em `docs/pesquisa/notas/`.

## Consentimento

Gravar uma conversa sem avisar pode ser ilegal dependendo de onde estão os participantes (em
Portugal é crime mesmo para quem participa da conversa), e guardar a voz de alguém é tratar dado
biométrico. Avise os participantes antes de gravar e só guarde a voz de quem concordou. Isto é
informação geral, não aconselhamento jurídico.

## Desenvolvimento

Requisitos: Node.js 22 ou mais recente.

```bash
npm install
```

```bash
npm run dev
```

Outros comandos:

| Comando             | O que faz                                                   |
| ------------------- | ----------------------------------------------------------- |
| `npm run typecheck` | Verifica os tipos do processo principal e da interface      |
| `npm run lint`      | Roda o ESLint                                               |
| `npm run build`     | Verifica os tipos e gera o app em `out/`                    |
| `npm run build:win` | Gera o instalador para Windows em `dist/`                   |
| `npm run atalho`    | Recria o atalho na Área de Trabalho                         |
| `npm run icones`    | Gera os ícones do app a partir de `scripts/icones/logo.svg` |

## Estrutura

```
src/
  main/      processo principal do Electron (janelas, arquivos, fila, equipe, IPC)
  preload/   ponte segura entre o processo principal e a interface
  renderer/  interface em React (janela principal e botão flutuante)
  shared/    tipos usados pelos dois lados
```
