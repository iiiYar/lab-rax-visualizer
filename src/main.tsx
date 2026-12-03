import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app'
import './index.css'
import { hydrateFromShareParam } from './store/use-build-store'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// A shared build link (?b=...) overrides persisted state, after asking when
// the current rack was changed; the dialog needs the app mounted first.
void hydrateFromShareParam()
