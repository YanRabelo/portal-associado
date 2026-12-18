import { AppHeader } from './components/AppHeader'
import { NotificacoesProvider } from './context/NotificacoesContext'
import { MeusBeneficios } from './pages/MeusBeneficios'

export default function App() {
  return (
    <NotificacoesProvider>
      <AppHeader />
      <MeusBeneficios />
    </NotificacoesProvider>
  )
}
