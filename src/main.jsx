import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
// Niche Capital 'A' diye import korun
import AuthProvider from './provider/AuthProvider.jsx' 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Niche Capital 'A' diye use korun */}
    <AuthProvider> 
      <App />
    </AuthProvider>
  </React.StrictMode>,
)