import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ClothingProvider } from './context/ClothingContext.tsx'
import { AccountsProvider } from './hooks/useAccounts.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AccountsProvider>
      <ClothingProvider>
        <App />
      </ClothingProvider>
    </AccountsProvider>
  </StrictMode>,
)
