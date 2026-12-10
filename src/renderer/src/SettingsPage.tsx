import { useEffect, useId, useState } from 'react'
import type { AppSettings, ClaudeStatus, SettingsPatch } from '../../shared/types'
import { ProgressBar } from './components'
import { errorMessage } from './errors'
import { formatMegabytes } from './format'
import { useModelDownload, useWidgetVisible, type Library } from './hooks'
import { Icon } from './icons'

/** Interruptor no estilo dos Ajustes do iPhone. */
function Switch({
  id,
  checked,
  onChange,
  disabled
}: {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}): React.JSX.Element {
  return (
    <input
      id={id}
      type="checkbox"
      role="switch"
      className="switch"
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
    />
  )
}

/** Uma linha de configuração: título, uma explicação curta e o controle à direita. */
function Setting({
  title,
  note,
  children,
  control
}: {
  title: string
  note?: React.ReactNode
  children?: React.ReactNode
  control?: (id: string) => React.ReactNode
}): React.JSX.Element {
  const id = useId()
  return (
    <li className="setting">
      <div className="setting-text">
        <label htmlFor={id} className="setting-title">
          {title}
        </label>
        {note && <span className="setting-note">{note}</span>}
        {children}
      </div>
      {control && <span className="setting-control">{control(id)}</span>}
    </li>
  )
}

function ModelSetting({ library }: { library: Library }): React.JSX.Element {
  const model = library.model
  const { progress, error, download } = useModelDownload(model?.downloadBytes ?? 0)
  const ready = model?.installed && model.voicesInstalled

  return (
    <Setting
      title="Modelos de fala e de voz"
      note={
        !model
          ? 'Verificando…'
          : progress
            ? `${formatMegabytes(progress.receivedBytes)} de ${formatMegabytes(progress.totalBytes)}`
            : ready
              ? 'Baixados. Tudo roda neste computador, sem internet.'
              : `Falta baixar ${formatMegabytes(model.downloadBytes)}, uma vez só.`
      }
      control={() =>
        ready ? (
          <span className="status-ok">
            <Icon name="check" size={16} /> Pronto
          </span>
        ) : (
          !progress &&
          model && (
            <button type="button" className="tinted" onClick={download}>
              Baixar
            </button>
          )
        )
      }
    >
      {progress && (
        <ProgressBar
          fraction={progress.receivedBytes / Math.max(1, progress.totalBytes)}
          label="Download dos modelos"
        />
      )}
      {error && <p className="error">Não foi possível baixar: {error}</p>}
    </Setting>
  )
}

function ClaudeSetting(): React.JSX.Element {
  const [status, setStatus] = useState<ClaudeStatus | null>(null)
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const check = (): void => {
    setChecking(true)
    window.api.getClaudeStatus().then(
      (result) => {
        setStatus(result)
        setChecking(false)
      },
      () => setChecking(false)
    )
  }

  useEffect(() => {
    let current = true
    window.api.getClaudeStatus().then(
      (result) => {
        if (!current) return
        setStatus(result)
        setChecking(false)
      },
      () => current && setChecking(false)
    )
    return () => {
      current = false
    }
  }, [])

  const login = (): void => {
    setError(null)
    window.api.openClaudeLogin().catch((e: unknown) => setError(errorMessage(e)))
  }

  let note: React.ReactNode
  let control: React.ReactNode = null
  if (checking) {
    note = 'Verificando…'
  } else if (!status?.installed) {
    note = (
      <>
        Não encontrado. Instale o Claude Code (
        <a
          href="https://docs.claude.com/pt/docs/claude-code/setup"
          target="_blank"
          rel="noreferrer"
        >
          como instalar
        </a>
        ) e verifique de novo.
      </>
    )
    control = (
      <button type="button" onClick={check}>
        Verificar
      </button>
    )
  } else if (status.loggedIn) {
    note = 'Conectado com a sua conta.'
    control = (
      <span className="status-ok">
        <Icon name="check" size={16} /> Pronto
      </span>
    )
  } else {
    note =
      status.loggedIn === false
        ? 'Instalado, mas sem login. Entre com a sua conta no terminal que vai abrir e depois verifique.'
        : 'Instalado. Não deu para saber se há login.'
    control = (
      <span className="setting-buttons">
        <button type="button" onClick={check}>
          Verificar
        </button>
        <button type="button" className="tinted" onClick={login}>
          Entrar
        </button>
      </span>
    )
  }

  return (
    <Setting title="Claude Code" note={note} control={() => control}>
      {error && <p className="error">{error}</p>}
    </Setting>
  )
}

function FolderSetting({
  title,
  path,
  onOpen
}: {
  title: string
  path: string
  onOpen: () => Promise<void>
}): React.JSX.Element {
  return (
    <Setting
      title={title}
      note={<span className="path">{path}</span>}
      control={() => (
        <button type="button" onClick={() => void onOpen()}>
          <Icon name="folder" size={16} />
          Abrir
        </button>
      )}
    />
  )
}

/** Configurações: o que antes era preparado à mão, para qualquer pessoa conseguir sozinha. */
export function SettingsPage({ library }: { library: Library }): React.JSX.Element {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [error, setError] = useState<string | null>(null)
  const widgetVisible = useWidgetVisible()

  useEffect(() => {
    let current = true
    window.api.getSettings().then(
      (result) => current && setSettings(result),
      (e: unknown) => current && setError(errorMessage(e))
    )
    return () => {
      current = false
    }
  }, [])

  const update = (patch: SettingsPatch): void => {
    if (settings) setSettings({ ...settings, ...patch })
    window.api.updateSettings(patch).then(setSettings, (e: unknown) => setError(errorMessage(e)))
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Configurações</h1>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="group">
        <h2 className="group-title">Transcrição</h2>
        <ul className="list settings">
          <ModelSetting library={library} />
          <Setting
            title="Transcrever ao parar a gravação"
            note="Uma gravação por vez, sem segurar o computador."
            control={(id) =>
              settings && (
                <Switch
                  id={id}
                  checked={settings.autoTranscribe}
                  onChange={(value) => update({ autoTranscribe: value })}
                />
              )
            }
          />
        </ul>
      </section>

      <section className="group">
        <h2 className="group-title">Nome das reuniões</h2>
        <ul className="list settings">
          <ClaudeSetting />
          <Setting
            title="Dar nome sozinho"
            note="Depois de transcrever, o Claude lê o texto e sugere um nome. O texto vai para a Anthropic nessa hora."
            control={(id) =>
              settings && (
                <Switch
                  id={id}
                  checked={settings.autoTitle}
                  onChange={(value) => update({ autoTitle: value })}
                />
              )
            }
          />
        </ul>
      </section>

      <section className="group">
        <h2 className="group-title">App</h2>
        <ul className="list settings">
          <Setting
            title="Botão flutuante"
            note="A pílula que grava por cima das outras janelas."
            control={(id) =>
              widgetVisible !== null && (
                <Switch
                  id={id}
                  checked={widgetVisible}
                  onChange={(value) => void window.api.setWidgetVisible(value)}
                />
              )
            }
          />
          <Setting
            title="Abrir junto com o Windows"
            note={
              settings?.openAtLogin === null
                ? 'Disponível no app instalado.'
                : 'Fica ao lado do relógio, pronto para gravar.'
            }
            control={(id) =>
              settings && (
                <Switch
                  id={id}
                  checked={settings.openAtLogin === true}
                  disabled={settings.openAtLogin === null}
                  onChange={(value) => update({ openAtLogin: value })}
                />
              )
            }
          />
        </ul>
      </section>

      {settings && (
        <section className="group">
          <h2 className="group-title">Pastas</h2>
          <ul className="list settings">
            <FolderSetting
              title="Transcrições (.txt)"
              path={settings.transcriptsDir}
              onOpen={() => window.api.openDataDir()}
            />
            <FolderSetting
              title="Áudio, vozes e modelos"
              path={settings.appDataDir}
              onOpen={() => window.api.openAppDataDir()}
            />
          </ul>
        </section>
      )}

      {settings && <p className="about">Dito e Feito {settings.version}</p>}
    </div>
  )
}
