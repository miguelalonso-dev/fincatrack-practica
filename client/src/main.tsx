import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import SesionProvider from './context/SesionProvider'
import TrabajosProvider from './context/TrabajosProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SesionProvider>
        <TrabajosProvider>
          <App />
        </TrabajosProvider>
      </SesionProvider>
    </BrowserRouter>
  </StrictMode>,
)