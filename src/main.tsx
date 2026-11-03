import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { MEDCID_ECOSYSTEMS, isStudyRoute } from './lib/ecosystems'
import './index.css'

const StudyHub = lazy(() => import('./features/ModuleHub'))

const route = window.location.pathname.replace(/\/+$/, '') || '/'

function ProductBoundary({ legacy = false }: { legacy?: boolean }) {
  return (
    <main className="shell">
      <section className="hero">
        <span className="eyebrow">{legacy ? 'MEDCID PLANNER' : 'MEDCID STUDY · ACESSO FECHADO'}</span>
        <h1>{legacy ? 'O Planner agora é um produto separado.' : 'Este ambiente ainda não está liberado.'}</h1>
        <p>{legacy
          ? 'Para organizar disciplinas, tarefas e horários, use o MEDCID Planner original. Aqui ficam os módulos de estudo por disciplina.'
          : 'O MEDCID STUDY está em desenvolvimento interno. Ainda não existem inscrições, cobrança ou acesso autenticado disponível.'}
        </p>
        <a className="back-home" href={legacy ? MEDCID_ECOSYSTEMS.planner.siteUrl : '/central'}>
          {legacy ? 'Abrir MEDCID Planner ↗' : 'Voltar à Central STUDY'}
        </a>
      </section>
    </main>
  )
}

function Site() {
  if (isStudyRoute(route)) {
    document.title = 'MEDCID STUDY — Sua biblioteca de Medicina'
    return (
      <Suspense fallback={<main className="shell">Abrindo MEDCID STUDY…</main>}>
        <StudyHub />
      </Suspense>
    )
  }
  if (route === '/demo/primeiro-periodo') {
    document.title = 'MEDCID Planner — Produto independente'
    return <ProductBoundary legacy />
  }
  document.title = 'MEDCID STUDY — Acesso fechado'
  return <ProductBoundary />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Site />
  </StrictMode>,
)
