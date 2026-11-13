import './assets/main.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Widget from './Widget'

// O mesmo pacote serve as duas janelas; o processo principal escolhe a tela pelo `#` da URL.
const isWidget = window.location.hash === '#flutuante'
document.body.classList.toggle('widget-window', isWidget)

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isWidget ? <Widget /> : <App />}</StrictMode>
)
