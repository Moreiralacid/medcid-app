import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { Beta, Landing } from './features/Marketing'
import './index.css'

const PrivateApp = lazy(() => import('./App'))
const FirstPeriodDemo = lazy(() => import('./features/FirstPeriodDemo'))
const ModuleHub = lazy(() => import('./features/ModuleHub'))

const route = window.location.pathname.replace(/\/+$/, '') || '/'
const configured = Boolean(
  import.meta.env.VITE_SUPABASE_URL?.trim() &&
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim(),
)

function SetupPending() {
  return (
    <main className="shell">
      <section className="hero">
        <span className="eyebrow">MEDCID · beta fechado</span>
        <h1>O ambiente de estudos ainda não está liberado.</h1>
        <p>
          A versão comercial está sendo preparada. O acesso depende da
          configuração do backend e de testes de segurança antes do beta.
        </p>
        <a href="/" className="back-home">Voltar para a apresentação</a>
      </section>
    </main>
  )
}

function Site() {
  if (route === '/central') {
    document.title = 'MEDCID · Central de Estudos'
    return <Suspense fallback={<main className="shell">Abrindo a central…</main>}><ModuleHub /></Suspense>
  }
  if (route === '/demo/primeiro-periodo') {
    document.title = 'MEDCID · Protótipo do 1º período'
    return (
      <Suspense fallback={<main className="shell">Abrindo o protótipo…</main>}>
        <FirstPeriodDemo />
      </Suspense>
    )
  }
  if (route === '/app') {
    document.title = 'Entrar no MEDCID'
    if (!configured || import.meta.env.VITE_ENABLE_PRIVATE_APP !== 'true') return <SetupPending />
    return (
      <Suspense fallback={<main className="shell">Carregando MEDCID…</main>}>
        <PrivateApp />
      </Suspense>
    )
  }

  if (route === '/beta') {
    document.title = 'Participar do beta | MEDCID'
    return <Beta />
  }

  document.title = 'MEDCID — Clareza para estudar Medicina'
  return <Landing />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Site />
  </StrictMode>,
)
