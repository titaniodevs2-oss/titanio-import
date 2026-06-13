import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { seedIfEmpty } from '@/lib/seed'

// Sembrar datos de ejemplo antes del primer render si el storage está vacío.
seedIfEmpty()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
