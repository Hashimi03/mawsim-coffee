import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/noto-naskh-arabic'
import '@fontsource/ibm-plex-sans-arabic/400.css'
import '@fontsource/ibm-plex-sans-arabic/500.css'
import './styles.css'
import App from './App'
import { BasketProvider } from './lib/store'

const base = import.meta.env.BASE_URL.replace(/\/$/, '')
createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={base}>
    <BasketProvider>
      <App />
    </BasketProvider>
  </BrowserRouter>
)
