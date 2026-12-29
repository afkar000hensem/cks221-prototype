import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './effects/effects.css'
import SoundToggle from './effects/SoundToggle.jsx'
import { installEffects } from './effects/sounds.js'

installEffects()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SoundToggle />
    <App />
  </StrictMode>
)