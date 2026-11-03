import { useState } from 'react'
import {
  existingGithubProjects,
  futurePeriods,
  githubRepositoryUrl,
  periodOneCatalog,
  publicModuleRoute,
} from '../lib/moduleCatalog'
import './firstPeriod.css'
import './moduleHub.css'

export default function ModuleHub() {
  const [selectedPeriod, setSelectedPeriod] = useState(1)
  const [showGithub, setShowGithub] = useState(false)
  const planned = periodOneCatalog.filter(module => module.state === 'planned').length
  return (
    <div className="fp-page mh-page">
      <header className="fp-header mh-header">
        <a className="fp-brand" href="/" aria-label="MEDCID, voltar ao site">
          <span className="fp-brand-mark">M<span>.</span></span>
          <strong>MEDCID</strong>
        </a>
        <nav aria-label="Navegação da central" className="mh-nav">
          <a href="#mh-periods">Períodos</a>
          <a href="#mh-courses">Disciplinas</a>
          <a href="#mh-integrations">Integrações</a>
        </nav>
        <a className="mh-return" href="/demo/primeiro-periodo">Abrir planner <span aria-hidden="true">↗</span></a>
      </header>
      <main className="mh-wrap">
        <section className="mh-hero" aria-labelledby="mh-title">
          <div className="mh-copy">
            <span className="mh-kicker">CENTRAL DE ESTUDOS · PROTÓTIPO 2027</span>
            <h1 id="mh-title">Uma biblioteca inteira.<br/><em>O primeiro período é por nossa conta.</em></h1>
            <p>Encontre seus módulos acadêmicos dentro de uma central. O 1º período será o presente de boas-vindas do MEDCID; os outros períodos estão sendo planejados como uma oferta futura.</p>
            <div className="mh-actions">
              <a className="mh-primary" href="#mh-courses">Explorar o 1º período <span aria-hidden="true">↗</span></a>
              <a className="mh-secondary" href="#mh-integrations">Ver projetos GitHub</a>
            </div>
            <small>Prévia interna, com dados fictícios. Sem cadastros, cobrança ou inscrições.</small>
          </div>
          <div className="mh-hero-side" aria-hidden="true">
            <div className="mh-preview-top"><span className="mh-preview-mark">M.</span><span>MEDCID / SUA JORNADA</span><span className="mh-preview-light"/></div>
            <div className="mh-journey">
              <span>ESCOLHA SEU CAMINHO</span>
              <div className="mh-journey-main"><strong>01</strong><div><b>1º PERÍODO</b><small>Brinde de boas-vindas</small></div><i>✓</i></div>
              <div className="mh-journey-secondary"><strong>02—12</strong><div><b>PRÓXIMOS PERÍODOS</b><small>Acesso futuro, ainda não disponível</small></div><i>↗</i></div>
            </div>
          </div>
        </section>

        <section id="mh-periods" className="mh-section" aria-labelledby="mh-periods-title">
          <div className="mh-section-heading">
            <div><span className="mh-index">01 / SUA TRAJETÓRIA</span><h2 id="mh-periods-title">Escolha um período</h2><p>O caminho gratuito começa no 1º período. Os demais ainda não estão à venda.</p></div>
          </div>
          <div className="mh-period-grid">
            <button className={selectedPeriod === 1 ? 'mh-period selected' : 'mh-period'} type="button" aria-pressed={selectedPeriod===1} onClick={()=>setSelectedPeriod(1)}>
              <span>01</span><strong>1º período</strong><small>Gratuito · presente</small>
            </button>
            {futurePeriods.map(period=>(
              <button type="button" key={period.period}
                className={selectedPeriod===period.period?'mh-period selected':'mh-period'}
                aria-pressed={selectedPeriod===period.period}
                onClick={()=>setSelectedPeriod(period.period)}>
                <span>{String(period.period).padStart(2,'0')}</span>
                <strong>{period.period}º período</strong>
                <small>Em planejamento</small>
              </button>
            ))}
          </div>
        </section>

        <section id="mh-courses" className="mh-section" aria-labelledby="mh-courses-title">
          <div className="mh-section-heading">
            <div>
              <span className="mh-index">02 / BIBLIOTECA ACADÊMICA</span>
              <h2 id="mh-courses-title">{selectedPeriod===1?'Primeiro período: um presente para começar.':selectedPeriod+'º período: próximo capítulo.'}</h2>
              <p>{selectedPeriod===1
                ? 'Os nomes abaixo são referências provisórias de uma matriz antiga. A grade de 2027 será confirmada pelos planos de ensino oficiais.'
                : 'Este módulo poderá fazer parte de uma oferta paga, mas preço, pagamento e acesso ainda não foram implementados.'}
              </p>
            </div>
            {selectedPeriod===1&&<span className="mh-library-count">{periodOneCatalog.length} módulos · {planned} previstos</span>}
          </div>
          {selectedPeriod===1 ? (
            <div className="mh-course-grid">
              {periodOneCatalog.map((module, index)=>{
                const route=publicModuleRoute(module)
                return <article className={route?'mh-course mh-course-featured':'mh-course'} key={module.id}>
                  <div className="mh-course-top"><span className="mh-course-number">{String(index+1).padStart(2,'0')}</span><span className={route?'mh-pill mh-pill-demo':'mh-pill'}>{route?'Abrir demonstração':'Em preparação'}</span></div>
                  <div className="mh-course-icon" aria-hidden="true">{module.type==='planner'?'✳':'▤'}</div>
                  <h3>{module.title}</h3><p>{module.summary}</p>
                  {route ? <a className="mh-course-link" href={route}>Abrir módulo <span aria-hidden="true">↗</span></a>
                    : <span className="mh-course-pending">Conteúdo em desenvolvimento</span>}
                </article>
              })}
            </div>
          ) : (
            <div className="mh-locked">
              <div className="mh-locked-icon" aria-hidden="true">⌁</div>
              <span className="mh-index">ESTRUTURA PREVISTA</span>
              <h3>{selectedPeriod}º período</h3>
              <p>Este período ainda não possui conteúdo disponível. A futura liberação dependerá de validação curricular, desenvolvimento e controle seguro de acesso — não de um simples cadeado na página.</p>
              <span className="mh-locked-label">Sem vendas · Sem inscrições · Sem coleta de dados</span>
            </div>
          )}
        </section>

        <section id="mh-integrations" className="mh-section mh-integrations" aria-labelledby="mh-int-title">
          <div className="mh-section-heading">
            <div><span className="mh-index">03 / LABORATÓRIO DE INTEGRAÇÃO</span>
              <h2 id="mh-int-title">Os sites que você já construiu.</h2>
              <p>Como na central do Batcomputador, este espaço reúne projetos acadêmicos existentes do GitHub. Agora são referências técnicas, não módulos pagos.</p>
            </div>
            <button type="button" className="mh-show-repos" aria-expanded={showGithub} onClick={()=>setShowGithub(value=>!value)}>
              {showGithub?'Ocultar projetos':'Mostrar projetos GitHub'} <span aria-hidden="true">{showGithub?'−':'+'}</span>
            </button>
          </div>
          {showGithub&&<div className="mh-repo-grid">
            {existingGithubProjects.map(p=>(
              <article className="mh-repo" key={p.id}>
                <div className="mh-repo-top"><span className="mh-repo-icon" aria-hidden="true">⌘</span><span className="mh-repo-label">REPOSITÓRIO PÚBLICO</span></div>
                <h3>{p.title}</h3><p>{p.note}</p>
                <small>{p.repository}</small>
                <a href={githubRepositoryUrl(p)} target="_blank" rel="noopener noreferrer">Ver código no GitHub <span aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>}
          <p className="mh-caution">Atenção: os projetos antigos têm links públicos. O MEDCID não deve vendê-los como conteúdo exclusivo enquanto permanecerem acessíveis fora de um sistema de autorização. Progresso, login e dados desses sites ainda não estão sincronizados com a central.</p>
        </section>

        <footer className="mh-footer">
          <div className="fp-footer-brand"><span className="fp-footer-mark">M.</span><div><strong>MEDCID Planner</strong><small>Uma central de estudos, não doze sites desconectados.</small></div></div>
          <p>Catálogo ilustrativo para desenvolvimento interno. Conteúdos e ofertas sujeitos a revisão curricular, acadêmica e comercial.</p>
          <a href="/demo/primeiro-periodo">Ir para o planner ↗</a>
        </footer>
      </main>
    </div>
  )
}
