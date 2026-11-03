import { useMemo, useState } from 'react'
import { calculatePriority } from '../lib/priority'
import type { Subject, Topic } from '../types/domain'
import './marketing.css'

const demoSubjects: Subject[] = [
  { id: 'clinica', user_id: 'demo', name: 'Clínica Médica', priority_weight: 8 },
  { id: 'cirurgia', user_id: 'demo', name: 'Clínica Cirúrgica', priority_weight: 6 },
  { id: 'dermato', user_id: 'demo', name: 'Dermatologia', priority_weight: 5 },
]

function datePlusDays(days: number): string {
  const today = new Date()
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function demoTopic(subjectId: string, mastery: number, difficulty: number): Topic {
  return {
    id: `topic-${subjectId}`,
    user_id: 'demo',
    subject_id: subjectId,
    name: subjectId === 'clinica' ? 'Vasculites' : subjectId === 'cirurgia' ? 'Drenagem torácica' : 'Farmacodermias',
    difficulty,
    mastery,
    status: 'pending',
  }
}

function Icon({ name }: { name: 'spark' | 'calendar' | 'chart' | 'review' }) {
  const paths = {
    spark: <><path d="M12 2 9.8 9.8 2 12l7.8 2.2L12 22l2.2-7.8L22 12l-7.8-2.2L12 2Z"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15h3"/></>,
    chart: <><path d="M4 20V4M4 20h16M8 15l4-5 3 3 5-7"/></>,
    review: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.7 9a7 7 0 0 1 11.9-2L20 12M4 12l2.4 5a7 7 0 0 0 11.9-2"/></>,
  }[name]
  return <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>
}

function DemoBoard() {
  const [days, setDays] = useState(5)
  const [difficulty, setDifficulty] = useState(4)
  const [mastery, setMastery] = useState(2)

  const priorities = useMemo(() => {
    const now = new Date()
    const examsInDays = [days, 12, 18]
    return demoSubjects.map((subject, index) => {
      const topic = demoTopic(subject.id, index === 0 ? mastery : 3, index === 0 ? difficulty : 3)
      const exam = {
        id: `exam-${subject.id}`,
        user_id: 'demo',
        subject_id: subject.id,
        title: 'Próxima avaliação',
        exam_date: datePlusDays(examsInDays[index]),
        weight: null,
      }
      return {
        ...calculatePriority({ subject, exam, topics: [topic] }, now),
        topic: topic.name,
      }
    }).sort((a, b) => b.score - a.score)
  }, [days, mastery, difficulty])

  const leader = priorities[0]

  return (
    <div className="mk-demo" id="simulador">
      <div className="mk-demo-controls">
        <span className="mk-kicker">TESTE INTERATIVO · EXEMPLO FICTÍCIO</span>
        <h2>Veja como o MEDCID pensa.</h2>
        <p>Altere os fatores de uma matéria. A ordem de prioridade é recalculada usando o motor do produto.</p>
        <div className="mk-slider-field">
          <label htmlFor="mk-days">Dias para a prova de Clínica Médica <strong>{days} dias</strong></label>
          <input id="mk-days" type="range" min="1" max="30" value={days} onChange={event => setDays(Number(event.target.value))} />
        </div>
        <div className="mk-slider-field">
          <label htmlFor="mk-difficulty">Dificuldade <strong>{difficulty}/5</strong></label>
          <input id="mk-difficulty" type="range" min="1" max="5" value={difficulty} onChange={event => setDifficulty(Number(event.target.value))} />
        </div>
        <div className="mk-slider-field">
          <label htmlFor="mk-mastery">Seu domínio <strong>{mastery}/5</strong></label>
          <input id="mk-mastery" type="range" min="1" max="5" value={mastery} onChange={event => setMastery(Number(event.target.value))} />
        </div>
        <p className="mk-footnote">Pontuações heurísticas de demonstração, não uma medida validada de aprendizagem ou garantia de melhor nota.</p>
      </div>
      <div className="mk-product-preview" aria-live="polite" aria-atomic="true">
        <div className="mk-preview-bar"><div className="mk-preview-logo">M<span>.</span></div><span>MEDCID <em>/ VISÃO DE HOJE</em></span><span className="mk-live-dot">SIMULAÇÃO</span></div>
        <div className="mk-preview-body">
          <div className="mk-preview-heading">Seu foco está aqui.</div>
          <div className="mk-main-task">
            <div className="mk-preview-eyebrow">PRIORIDADE ATUAL</div>
            <h3>{leader.topic}</h3>
            <p>{leader.subjectName}</p>
            <div className="mk-reasons">{leader.reason.slice(0, 2).map(reason => <span key={reason}>{reason}</span>)}</div>
            <div className="mk-focus-action"><span>Foco sugerido</span><strong>Revisar o assunto + praticar questões</strong></div>
          </div>
          <div className="mk-preview-list-title">ORDEM DE PRIORIDADES</div>
          {priorities.map((item, index) => (
            <div key={item.subjectId} className="mk-priority-row">
              <span className="mk-order">0{index + 1}</span>
              <span className="mk-priority-name">{item.subjectName}<small>{item.topic}</small></span>
              <span className="mk-priority-score">{item.score}<small>/100</small></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SiteHeader() {
  return (
    <header className="mk-header">
      <a href="/" className="mk-brand" aria-label="MEDCID — página inicial">
        <span className="mk-brand-mark">M<span>.</span></span>
        <span>MEDCID</span>
      </a>
      <nav aria-label="Navegação principal">
        <a href="/#como-funciona">Como funciona</a>
        <a href="/#simulador">Simulador</a><a href="/demo/primeiro-periodo">1º período</a>
        <a href="/#planos">Planos</a>
      </nav>
      <a href="/beta" className="mk-top-cta">Participar do beta <span aria-hidden="true">↗</span></a>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="mk-footer">
      <div><div className="mk-brand"><span className="mk-brand-mark">M<span>.</span></span><span>MEDCID</span></div><p>Menos tempo decidindo. Mais clareza para estudar.</p></div>
      <div><a href="/#como-funciona">O produto</a><a href="/beta">Beta fechado</a><a href="/#planos">Planos</a></div>
      <small>MEDCID em desenvolvimento. Preços, marca e recursos sujeitos a revisão antes do lançamento.</small>
    </footer>
  )
}

export function Landing() {
  return (
    <div className="mk-site">
      <SiteHeader />
      <main>
        <section className="mk-hero" aria-labelledby="mk-hero-title">
          <div className="mk-hero-light mk-hero-light-one" aria-hidden="true"/>
          <div className="mk-hero-light mk-hero-light-two" aria-hidden="true"/>
          <div className="mk-hero-content">
            <div className="mk-availability"><span/> EM DESENVOLVIMENTO · BETA FECHADO</div>
            <h1 id="mk-hero-title">Sua próxima prova não precisa virar <em>caos.</em></h1>
            <p>O MEDCID organiza disciplinas, assuntos, provas e revisões em prioridades claras. Um sistema de estudos pensado para a rotina de Medicina.</p>
            <div className="mk-hero-buttons">
              <a href="/#simulador" className="mk-button mk-button-primary">Testar o simulador <span aria-hidden="true">↗</span></a>
              <a href="/demo/primeiro-periodo" className="mk-button mk-button-outline">Conhecer modelo do 1º período <span aria-hidden="true">→</span></a>
            </div>
            <div className="mk-smallprint"><span className="mk-symbol">✳</span> Construído para transformar planejamento em ação, um dia de cada vez.</div>
          </div>
          <div className="mk-hero-decoration" aria-hidden="true"><span>01</span><span>SEU PRÓXIMO PASSO</span><div className="mk-deco-grid"><i/><i/><i/><i/><i/><i/></div></div>
        </section>

        <section className="mk-statement" id="como-funciona">
          <div className="mk-section-label">01 / A IDEIA</div>
          <div><h2>Você não precisa de <span>outro lugar para listar tarefas.</span> Precisa saber o que fazer primeiro.</h2>
            <p>O MEDCID une proximidade das provas, dificuldade dos temas, domínio declarado e revisões pendentes para sugerir onde concentrar esforço.</p>
          </div>
        </section>

        <section className="mk-features">
          <article><div className="mk-feature-icon"><Icon name="calendar"/></div><span>01 / ORGANIZE</span><h3>Seu semestre em uma só visão.</h3><p>Centralize disciplinas, avaliações e assuntos sem reconstruir o cronograma toda semana.</p></article>
          <article><div className="mk-feature-icon"><Icon name="spark"/></div><span>02 / PRIORIZE</span><h3>Veja o que estudar agora.</h3><p>O motor combina fatores acadêmicos e apresenta uma prioridade para o dia.</p></article>
          <article><div className="mk-feature-icon"><Icon name="review"/></div><span>03 / REVISE</span><h3>Lembre o que importa.</h3><p>Programe revisões e acompanhe o que está concluído e o que ficou pendente.</p></article>
          <article><div className="mk-feature-icon"><Icon name="chart"/></div><span>04 / AJUSTE</span><h3>Aprenda com o desempenho.</h3><p>Registre questões e use os acertos para complementar suas prioridades.</p></article>
        </section>

        <section className="mk-demo-section"><div className="mk-section-top"><span>02 / O PRODUTO</span><span>SEM CADASTRO · EXPERIMENTE</span></div><DemoBoard /></section>

        <section className="mk-steps">
          <div><span className="mk-kicker">03 / ROTINA</span><h2>Três passos.<br /><em>Um plano mais claro.</em></h2></div>
          <ol>
            <li><span>01</span><div><h3>Conte ao MEDCID sobre seu semestre.</h3><p>Disciplinas, avaliações, assuntos e uma noção honesta do que você domina.</p></div></li>
            <li><span>02</span><div><h3>Receba uma prioridade e um plano de 7 dias.</h3><p>Uma recomendação inicial calculada com os dados fornecidos.</p></div></li>
            <li><span>03</span><div><h3>Estude, marque e ajuste.</h3><p>Conclua tarefas, faça revisões e registre questões para orientar o próximo ciclo.</p></div></li>
          </ol>
        </section>

        <section className="mk-pricing" id="planos">
          <div className="mk-section-label">04 / ACESSO</div>
          <div className="mk-pricing-head"><h2>Primeiro, <em>valor real.</em><br/>Depois, planos pagos.</h2><p>Durante o beta inicial, os recursos centrais serão disponibilizados aos participantes selecionados. As condições comerciais definitivas ainda não foram estabelecidas.</p></div>
          <div className="mk-pricing-grid">
            <article className="mk-tier"><span>EXPERIMENTAR</span><h3>Free</h3><p>Planejamento, disciplinas, provas, assuntos e revisões para começar.</p><div className="mk-tier-meta">Previsto para lançamento</div></article>
            <article className="mk-tier mk-tier-accent"><div className="mk-tier-highlight">EM ESTUDO</div><span>IR ALÉM</span><h3>Pro</h3><p>Recursos avançados, histórico ampliado, análises e automações futuras.</p><div className="mk-tier-meta">Preço e benefícios a validar</div></article>
          </div>
        </section>

        <section className="mk-final-cta"><span className="mk-kicker">O PRÓXIMO CAPÍTULO</span><h2>Menos organização manual.<br/><em>Mais estudo com direção.</em></h2><p>Conheça os critérios de participação no primeiro beta fechado do MEDCID.</p><a href="/beta" className="mk-button mk-button-primary">Conhecer o beta <span aria-hidden="true">↗</span></a></section>
      </main>
      <SiteFooter />
    </div>
  )
}

export function Beta() {
  const rawFormUrl = import.meta.env.VITE_BETA_FORM_URL as string | undefined
  const formUrl = rawFormUrl && /^https:\/\//i.test(rawFormUrl) ? rawFormUrl : null
  const [checks, setChecks] = useState([false, false, false])
  const checked = checks.filter(Boolean).length
  const allReady = checked === checks.length
  const criteria = [
    'Estou cursando Medicina e quero organizar disciplinas e avaliações.',
    'Consigo testar a ferramenta regularmente e compartilhar feedback.',
    'Entendo que se trata de uma versão beta, ainda em desenvolvimento.',
  ]

  return (
    <div className="mk-site">
      <SiteHeader />
      <main className="mk-beta-main">
        <div className="mk-beta-heading"><span className="mk-kicker">PROGRAMA BETA · MEDCID</span><h1>Ajude a construir uma forma mais clara de <em>estudar Medicina.</em></h1><p>O primeiro beta será pequeno para que possamos identificar problemas, compreender o uso real e melhorar a ferramenta antes do lançamento.</p></div>
        <div className="mk-beta-layout">
          <section className="mk-beta-panel">
            <span className="mk-kicker">COMO FUNCIONA</span>
            <div className="mk-beta-step"><b>01</b><div><h2>Convite</h2><p>Estudantes selecionados recebem orientações de acesso quando a infraestrutura estiver validada.</p></div></div>
            <div className="mk-beta-step"><b>02</b><div><h2>Configuração</h2><p>Cadastre seu semestre, assuntos e provas. O MEDCID gera uma sugestão de foco.</p></div></div>
            <div className="mk-beta-step"><b>03</b><div><h2>Uso e retorno</h2><p>Utilize o sistema em semanas reais de estudo e conte onde ele ajudou ou atrapalhou.</p></div></div>
          </section>
          <section className="mk-beta-panel mk-beta-checks">
            <span className="mk-kicker">PRÉ-REQUISITOS</span><h2>Esse beta é para você?</h2>
            <p>Confira os critérios de participação. Este checklist não envia informações nem faz inscrição.</p>
            {criteria.map((label, index) => (
              <label key={label} className="mk-check-row">
                <input type="checkbox" checked={checks[index]} onChange={event => setChecks(current => current.map((v, i) => i === index ? event.target.checked : v))} />
                <span>{label}</span>
              </label>
            ))}
            <div className="mk-beta-status" aria-live="polite">{checked} de {checks.length} critérios confirmados</div>
            {formUrl && allReady ? (
              <a href={formUrl} target="_blank" rel="noopener noreferrer" className="mk-button mk-button-primary">Abrir inscrição externa <span aria-hidden="true">↗</span></a>
            ) : (
              <p className="mk-beta-pending">{formUrl ? 'Confirme os três critérios para abrir o formulário de inscrição.' : 'Inscrições ainda não abertas. O formulário será disponibilizado após a validação da infraestrutura e da privacidade.'}</p>
            )}
            <small>As respostas deste checklist ficam apenas na página e não são enviadas ao MEDCID. A hospedagem poderá registrar dados técnicos de acesso conforme a política aplicável. A seleção será explicada no formulário oficial quando estiver ativo.</small>
          </section>
        </div>
        <div className="mk-beta-bottom"><a href="/#simulador" className="mk-button mk-button-outline">Voltar ao simulador <span aria-hidden="true">↗</span></a></div>
      </main>
      <SiteFooter />
    </div>
  )
}
