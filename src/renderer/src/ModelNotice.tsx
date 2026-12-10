import { useEffect, useState } from 'react'
import type { DownloadProgress, ModelStatus } from '../../shared/types'
import { ProgressBar } from './components'
import { errorMessage } from './errors'
import { formatMegabytes } from './format'
import { Icon } from './icons'

/** Aviso de que falta baixar um modelo, com o download no próprio aviso. */
export function ModelNotice({ model }: { model: ModelStatus }): React.JSX.Element {
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => window.api.onModelDownloadProgress(setProgress), [])

  const download = (): void => {
    setError(null)
    setProgress({ receivedBytes: 0, totalBytes: model.downloadBytes })
    window.api.downloadModel().then(
      () => setProgress(null),
      (e: unknown) => {
        setProgress(null)
        setError(errorMessage(e))
      }
    )
  }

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
