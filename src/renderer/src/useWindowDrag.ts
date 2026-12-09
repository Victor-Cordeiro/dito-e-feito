import { useRef, useState } from 'react'

/**
 * Arrasta a janela do botão flutuante com o mouse: segurar em qualquer ponto que não seja botão
 * move a janela até soltar. A página só avisa início, movimento e fim; a posição é calculada no
 * processo principal, com a janela e o cursor reais. O ponteiro fica capturado para o arraste
 * continuar mesmo quando o cursor sai da janela.
 */
export function useWindowDrag(): {
  dragging: boolean
  handlers: {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => void
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => void
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => void
    onPointerCancel: (event: React.PointerEvent<HTMLElement>) => void
  }
} {
  const active = useRef(false)
  const frame = useRef(0)
  const [dragging, setDragging] = useState(false)

  const end = (event: React.PointerEvent<HTMLElement>): void => {
    if (!active.current) return
    active.current = false
    cancelAnimationFrame(frame.current)
    window.api.dragWidget('fim')
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return {
    dragging,
    handlers: {
      onPointerDown: (event) => {
        if (event.button !== 0) return
        if ((event.target as Element).closest('button')) return
        event.currentTarget.setPointerCapture(event.pointerId)
        active.current = true
        window.api.dragWidget('inicio')
        setDragging(true)
      },
      onPointerMove: () => {
        if (!active.current) return
        // Uma mudança de posição por quadro basta e evita encher o processo principal.
        cancelAnimationFrame(frame.current)
        frame.current = requestAnimationFrame(() => window.api.dragWidget('movendo'))
      },
      onPointerUp: end,
      onPointerCancel: end
    }
  }
}
