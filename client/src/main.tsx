import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import TrabajosProvider from './context/TrabajosProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <TrabajosProvider>
        <App />
      </TrabajosProvider>
    </BrowserRouter>
  </StrictMode>,
)