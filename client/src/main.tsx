import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { ThemeProvider } from '@/context/ThemeContext'
import { AuthProvider } from '@/context/AuthContext'
import { ShopProvider } from '@/context/ShopContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <ShopProvider>
          <App />
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3200,
              style: {
                borderRadius: '14px',
                background: '#0d1218',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                boxShadow: '0 20px 50px -20px rgba(0,0,0,.5)',
              },
              success: { iconTheme: { primary: '#dbba79', secondary: '#0d1218' } },
            }}
          />
        </ShopProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
