import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import { AppHeader } from './components/AppHeader';
import { MeusBeneficios } from './features/beneficios/MeusBeneficios';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppHeader />
    <MeusBeneficios />
  </StrictMode>,
);
