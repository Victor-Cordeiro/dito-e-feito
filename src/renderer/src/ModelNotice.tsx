import type { ModelStatus } from '../../shared/types'
import { ProgressBar } from './components'
import { formatMegabytes } from './format'
import { useModelDownload } from './hooks'
import { Icon } from './icons'

/** Aviso de que falta baixar um modelo, com o download no próprio aviso. */
export function ModelNotice({ model }: { model: ModelStatus }): React.JSX.Element {
  const { progress, error, download } = useModelDownload(model.downloadBytes)

  const what = model.installed
    ? 'Faltam os modelos que separam quem fala'
    : 'Falta o modelo que transcreve as reuniões'

  return (
    <div className="notice" role="status">
      <span className="notice-icon">
        <Icon name="info" />
      </span>
      <div className="notice-main">
        <strong>{what}</strong>
        <span className="muted small">
          {progress
            ? `${formatMegabytes(progress.receivedBytes)} de ${formatMegabytes(progress.totalBytes)}`
            : `${formatMegabytes(model.downloadBytes)}, uma vez só`}
        </span>
        {progress && (
          <ProgressBar
            fraction={progress.receivedBytes / Math.max(1, progress.totalBytes)}
            label="Download dos modelos"
          />
        )}
        {error && <p className="error">Não foi possível baixar: {error}</p>}
      </div>
      {!progress && (
        <button type="button" className="tinted" onClick={download}>
          Baixar
        </button>
      )}
    </div>
  )
}
