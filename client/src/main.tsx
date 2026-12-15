import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import TrabajosProvider from './context/TrabajosProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TrabajosProvider>
      <App />
    </TrabajosProvider>
  </StrictMode>,
)