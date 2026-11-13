/* global AudioWorkletProcessor, registerProcessor */
// Este arquivo é JavaScript puro porque o navegador o carrega direto na thread de áudio, então
// a regra de tipos de retorno do TypeScript não se aplica.
/* eslint-disable @typescript-eslint/explicit-function-return-type */

// Roda na thread de áudio. Recebe as duas trilhas (entrada 0: microfone, entrada 1: sistema),
// junta os blocos pequenos do navegador (128 amostras) em blocos de 2048 amostras (128 ms a
// 16 kHz) e envia as duas trilhas na mesma mensagem, para nunca saírem de sincronia.
const CHUNK_FRAMES = 2048

class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super()
    this.microfone = new Float32Array(CHUNK_FRAMES)
    this.sistema = new Float32Array(CHUNK_FRAMES)
    this.offset = 0
  }

  process(inputs) {
    // Sem sinal na entrada (fonte muda ou inativa), o navegador não entrega canal nenhum.
    // Nesse caso gravamos silêncio, para a linha do tempo continuar correndo.
    const microfone = inputs[0][0]
    const sistema = inputs[1][0]
    const frames = (microfone ?? sistema)?.length ?? 128

    for (let i = 0; i < frames; i++) {
      this.microfone[this.offset] = microfone ? microfone[i] : 0
      this.sistema[this.offset] = sistema ? sistema[i] : 0
      this.offset++

      if (this.offset === CHUNK_FRAMES) {
        this.port.postMessage({ microfone: this.microfone, sistema: this.sistema }, [
          this.microfone.buffer,
          this.sistema.buffer
        ])
        this.microfone = new Float32Array(CHUNK_FRAMES)
        this.sistema = new Float32Array(CHUNK_FRAMES)
        this.offset = 0
      }
    }
    return true
  }
}

registerProcessor('pcm-capture', PcmCaptureProcessor)
