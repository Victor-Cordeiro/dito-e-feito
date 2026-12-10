import { useCallback, useState } from 'react'
import { ConfirmDialog, type ConfirmOptions } from './components'

interface Pending {
  options: ConfirmOptions
  resolve: (confirmed: boolean) => void
}

/**
 * Confirmação com a caixa do app. Devolve o elemento a pôr na tela e uma função que pergunta e
 * espera a resposta: `if (await confirm({...})) apagar()`.
 */
export function useConfirm(): [React.ReactNode, (options: ConfirmOptions) => Promise<boolean>] {
  const [pending, setPending] = useState<Pending | null>(null)

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setPending({ options, resolve })),
    []
  )

  const element = pending ? (
    <ConfirmDialog
      options={pending.options}
      onAnswer={(confirmed) => {
        pending.resolve(confirmed)
        setPending(null)
      }}
    />
  ) : null

  return [element, confirm]
}
