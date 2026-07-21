import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          fontFamily: 'Poppins, sans-serif',
          borderRadius: '12px',
          background: '#1B3A2D',
          color: '#fff',
          fontSize: '14px',
        },
        success: {
          iconTheme: { primary: '#52B788', secondary: '#fff' },
        },
        error: {
          iconTheme: { primary: '#E76F51', secondary: '#fff' },
        },
      }}
    />
  </React.StrictMode>,
)


