import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Se houver um index.css que está deixando tudo preto, vamos ignorar agora
// import './index.css' 

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <App />
  )
} else {
  console.error("ERRO CRÍTICO: Não foi encontrado o ID 'root' no seu index.html");
}
