/** Transforma um erro qualquer em uma frase que pode ser mostrada na tela. */
export function errorMessage(error: unknown): string {
  if (error instanceof DOMException && error.name === 'NotAllowedError') {
    return 'O acesso ao microfone ou ao som do computador foi negado.'
  }
  if (error instanceof DOMException && error.name === 'NotFoundError') {
    return 'Nenhum microfone foi encontrado.'
  }
  const message = error instanceof Error ? error.message : String(error)
  // O Electron prefixa os erros vindos do processo principal com o nome do canal.
  return message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
}
