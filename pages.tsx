import { createRoot } from 'react-dom/client'
import Store from './app/Store'

const query =
  location.protocol === 'file:' ? location.hash.slice(1) : location.search
createRoot(document.getElementById('root')!).render(
  <Store initial={query.slice(1)} />,
)
