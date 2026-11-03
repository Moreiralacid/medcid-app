import { useMemo, useState, type FormEvent } from 'react'
import { addDaysLocal, todayIso } from '../lib/date'
import {
  createStarterWeek,
  prioritizeStarterTasks,
  starterSeed,
  type StarterSubject,
  type StarterTask,
} from '../lib/firstPeriod'
import './firstPeriod.css'

const howLong = [30, 45, 60, 90, 120]
const formatDay = (iso: string) => new Date(iso + 'T12:00:00')
  .toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })

export default function FirstPeriodDemo() {
  const today = todayIso()
  const [subjects, setSubjects] = useState<StarterSubject[]>([])
  const [tasks, setTasks] = useState<StarterTask[]>([])
  const [dailyMinutes, setDailyMinutes] = useState(60)
  const [subjectName, setSubjectName] = useState('')
  const [taskSubject, setTaskSubject] = useState('')
  const [taskTitle, setTaskTitle] = useState('')
  const [dueOn, setDueOn] = useState(today)
  const [minutes, setMinutes] = useState(45)
  const [difficulty, setDifficulty] = useState(2)
  const [showPlan, setShowPlan] = useState(false)
  const [darkTheme, setDarkTheme] = useState(false)
  const [message, setMessage] = useState('')

  const prioritized = useMemo(
    () => prioritizeStarterTasks(tasks, today),
    [tasks, today],
  )
  const week = useMemo(
    () => createStarterWeek(tasks, today, dailyMinutes),
    [tasks, today, dailyMinutes],
  )
  const completed = tasks.filter(task => task.done).length
  const pending = tasks.length - completed
  const plannedMinutes = week.reduce((sum, item) => sum + item.minutes, 0)
  const pendingMinutes = tasks.filter(task => !task.done).reduce((sum, task) => sum + task.minutes, 0)
  const unplannedMinutes = Math.max(0, pendingMinutes - plannedMinutes)
  const subjectById = new Map(subjects.map(item => [item.id, item.name]))
  const progress = [
    subjects.length > 0,
    tasks.length > 0,
    tasks.length > 0 && showPlan,
  ].filter(Boolean).length

  function addSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = subjectName.trim().slice(0, 80)
    if (!name) return
    if (subjects.some(s => s.name.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR'))) {
      setMessage('Essa disciplina já está cadastrada.')
      return
    }
    const id = crypto.randomUUID()
    setSubjects(old => [...old, { id, name }])
    if (!taskSubject) setTaskSubject(id)
    setSubjectName('')
    setMessage('Disciplina adicionada. Agora registre uma atividade.')
    setShowPlan(false)
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!subjects.some(s => s.id === taskSubject)) {
      setMessage('Escolha uma disciplina existente.')
      return
    }
    const title = taskTitle.trim().slice(0, 100)
    if (!title || dueOn.length !== 10 || dueOn[4] !== '-' || dueOn[7] !== '-') {
      setMessage('Informe um título e uma data válida.')
      return
    }
    if (dueOn < today) {
      setMessage('Para esta simulação, escolha hoje ou uma data futura.')
      return
    }
    const task: StarterTask = {
      id: crypto.randomUUID(),
      subjectId: taskSubject,
      title,
      dueOn,
      minutes: Math.max(15, Math.min(180, minutes)),
      difficulty: Math.max(1, Math.min(5, difficulty)),
      done: false,
    }
    setTasks(old => [...old, task])
    setTaskTitle('')
    setMessage('Atividade adicionada ao seu painel.')
    setShowPlan(false)
  }

  function loadExample() {
    const example = starterSeed(today)
    setSubjects(example.subjects)
    setTasks(example.tasks)
    setTaskSubject(example.subjects[0].id)
    setShowPlan(true)
    setMessage('Exemplo fictício carregado. Nenhum dado foi enviado.')
  }

  function clearDemo() {
    setSubjects([])
    setTasks([])
    setTaskSubject('')
    setShowPlan(false)
    setMessage('Simulação reiniciada.')
  }

  function finishTask(id: string) {
    setTasks(old => old.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  return (
    <div className={`fp-page${darkTheme ? " fp-dark" : ""}`}>
      <header className="fp-header">
        <a className="fp-brand" href="/" aria-label="Voltar ao MEDCID"><span className="fp-brand-mark">M<span>.</span></span><strong>MEDCID</strong></a>
        <nav className="fp-header-nav" aria-label="Navegação da demonstração">
          <a href="/central">Central de matérias</a>
          <a href="#fp-setup">Começo rápido</a>
          <a href="#fp-focus">Foco de hoje</a>
          <a href="#fp-week">Minha semana</a>
        </nav>
        <div className="fp-nav-actions">
          <button className="fp-theme-toggle" type="button" aria-pressed={darkTheme} onClick={() => setDarkTheme(old => !old)} title="Alternar tema claro e escuro do Planner">
            {darkTheme ? "☀ Tema claro" : "☾ Tema escuro"}
          </button>
          <a className="fp-back" href="/">Voltar ao site</a>
        </div>
      </header>

      <main className="fp-wrap">
        <section className="fp-intro" aria-labelledby="fp-hero-heading">
          <div className="fp-hero-copy">
          <div className="fp-eyebrow"><span className="fp-dot"/> MEDCID · MODELO DO 1º PERÍODO</div>
          <h1 id="fp-hero-heading">Seu primeiro semestre.<br/><em>Uma coisa de cada vez.</em></h1>
          <p>Uma experiência de organização acadêmica para quem está chegando à Medicina: disciplinas, primeiras atividades e uma semana de estudos que cabe na sua rotina.</p>
          <div className="fp-notice" role="note">
            <strong>Ambiente de demonstração.</strong> Use apenas informações fictícias. Os dados ficam somente nesta página e desaparecem ao recarregar; não são enviados ao Supabase. Nenhuma disciplina exibida aqui representa a grade oficial da UEA.
          </div>
          <div className="fp-actions">
            <button onClick={loadExample} type="button" className="fp-primary">Explorar exemplo fictício <span aria-hidden="true">↗</span></button>
            <a href="#fp-setup" className="fp-ghost fp-hero-link">Começar do zero <span aria-hidden="true">↓</span></a>
            <a href="/central" className="fp-ghost fp-hero-link">Central de matérias <span aria-hidden="true">↗</span></a>
          </div>
          </div>
          <div className="fp-hero-preview" aria-hidden="true">
            <div className="fp-preview-window">
              <div className="fp-preview-topbar">
                <span className="fp-mini-logo">M<span>.</span></span>
                <span>MEDCID <small>/ PRIMEIROS PASSOS</small></span>
                <i />
              </div>
              <div className="fp-preview-body">
                <span className="fp-preview-eyebrow">SUA JORNADA COMEÇA AQUI</span>
                <h2>Pequenos passos.<br/>Uma rotina mais clara.</h2>
                <div className="fp-preview-track">
                  <div><b>01</b><span>Organize as disciplinas</span><i /></div>
                  <div><b>02</b><span>Registre seus prazos</span><i /></div>
                  <div><b>03</b><span>Monte sua semana</span><i /></div>
                </div>
                <div className="fp-preview-note"><span>✳</span> Cada etapa no seu tempo.</div>
              </div>
            </div>
            <span className="fp-preview-decoration">01 / PRIMEIRO PERÍODO</span>
          </div>
        </section>

        <section className="fp-progress" aria-label="Progresso de preparação">
          <div><span>01</span><strong>Disciplinas</strong><small>{subjects.length ? subjects.length + ' cadastrada(s)' : 'Para começar'}</small></div>
          <div><span>02</span><strong>Atividades</strong><small>{tasks.length ? tasks.length + ' planejada(s)' : 'Primeiros prazos'}</small></div>
          <div><span>03</span><strong>Primeira semana</strong><small>{showPlan ? 'Plano gerado' : 'Em construção'}</small></div>
          <div className="fp-progress-bar" role="progressbar" aria-label="Etapas concluídas" aria-valuemin={0} aria-valuemax={3} aria-valuenow={progress}><span style={{ width: (progress * 100 / 3) + '%' }}/></div>
        </section>

        {message && <p className="fp-feedback" role="status">{message}</p>}

        <section className="fp-workspace" id="fp-setup" aria-labelledby="fp-setup-title">
          <div className="fp-section-heading">
            <div><span className="fp-section-index">01 / COMEÇO RÁPIDO</span><h2 id="fp-setup-title">O semestre começa com organização.</h2><p>Dois passos curtos para montar o seu primeiro painel. Você decide o que cadastrar.</p></div>
            <div className="fp-section-summary"><span>{subjects.length} disciplinas</span><span>{tasks.length} atividades</span><button type="button" onClick={clearDemo}>Limpar exemplo</button></div>
          </div>
          <div className="fp-setup-grid">
            <section className="fp-card" aria-labelledby="fp-subject-title">
              <div className="fp-card-heading"><span className="fp-step">PASSO 01</span><h2 id="fp-subject-title">Quais são suas disciplinas?</h2><p>Comece com uma. Não é necessário montar todo o semestre de uma vez.</p></div>
              <form onSubmit={addSubject} className="fp-form">
                <label htmlFor="fp-subject">Nome da disciplina</label>
                <div className="fp-inline"><input id="fp-subject" maxLength={80} placeholder="Ex.: Disciplina de exemplo" value={subjectName} onChange={e => setSubjectName(e.target.value)} required/><button type="submit">Adicionar</button></div>
              </form>
              {subjects.length > 0 ? <div className="fp-chips">{subjects.map(s => <span key={s.id}>{s.name}</span>)}</div> : <p className="fp-empty">Ainda não há disciplinas cadastradas.</p>}
            </section>

            <section className="fp-card" aria-labelledby="fp-task-title">
              <div className="fp-card-heading"><span className="fp-step">PASSO 02</span><h2 id="fp-task-title">O que precisa ser feito?</h2><p>Pense em tarefas pequenas: revisar uma aula, ler um trecho, preparar uma atividade.</p></div>
              <form onSubmit={addTask} className="fp-form fp-task-form">
                <label htmlFor="fp-task-subject">Disciplina</label>
                <select id="fp-task-subject" value={taskSubject} onChange={e => setTaskSubject(e.target.value)} required disabled={!subjects.length}>
                  <option value="" disabled>Selecione uma disciplina</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <label htmlFor="fp-task-name">Atividade</label>
                <input id="fp-task-name" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} maxLength={100} placeholder="Ex.: Revisar a primeira aula" required/>
                <div className="fp-form-grid">
                  <div><label htmlFor="fp-due">Prazo</label><input type="date" id="fp-due" min={today} value={dueOn} onChange={e => setDueOn(e.target.value)} required/></div>
                  <div><label htmlFor="fp-duration">Tempo estimado</label><select id="fp-duration" value={minutes} onChange={e => setMinutes(Number(e.target.value))}>{[15,30,45,60,90,120,180].map(n => <option key={n} value={n}>{n} min</option>)}</select></div>
                </div>
                <label htmlFor="fp-difficulty">Dificuldade percebida: <strong>{difficulty}/5</strong></label>
                <input id="fp-difficulty" type="range" min="1" max="5" value={difficulty} onChange={e => setDifficulty(Number(e.target.value))}/>
                <button type="submit" disabled={!subjects.length}>Adicionar atividade</button>
              </form>
            </section>
          </div>
        </section>

        <section className="fp-spotlight" id="fp-focus" aria-labelledby="fp-focus-title">
          <div className="fp-section-heading">
            <div><span className="fp-section-index">02 / FOCO DE HOJE</span><h2>Menos indecisão. Mais direção.</h2><p>Seu painel muda conforme os prazos e as tarefas concluídas.</p></div>
            <div className="fp-section-summary"><span>{pending} pendentes</span><span>{completed} concluídas</span></div>
          </div>
          <section className="fp-card fp-focus" aria-labelledby="fp-focus-title">
              <div className="fp-card-heading"><span className="fp-step">SUA VISÃO DE HOJE</span><h2 id="fp-focus-title">Por onde começar?</h2><p>Uma sugestão de cada vez, com motivos transparentes.</p></div>
              {prioritized[0] ? <>
                <div className="fp-main-task">
                  <span>PRIMEIRA SUGESTÃO</span>
                  <h3>{prioritized[0].title}</h3>
                  <p>{subjectById.get(prioritized[0].subjectId)}</p>
                  <div className="fp-reason"><span>{prioritized[0].explanation}</span><span>Dificuldade {prioritized[0].difficulty}/5</span></div>
                </div>
                <div className="fp-list">
                  {prioritized.map(t => <div className="fp-task-row" key={t.id}>
                    <div><strong>{t.title}</strong><small>{subjectById.get(t.subjectId)} · {formatDay(t.dueOn)} · {t.minutes} min</small></div>
                    <button className="fp-tick" title="Marcar tarefa concluída" aria-label={'Concluir ' + t.title} onClick={() => finishTask(t.id)}>✓</button>
                  </div>)}
                </div>
                <p className="fp-small">Ordem gerada por uma heurística de prazo e dificuldade. Não mede aprendizagem e pode ser ajustada pelo aluno.</p>
              </> : <div className="fp-placeholder"><span>✳</span><p>{tasks.length ? 'Você concluiu todas as atividades desta simulação.' : 'Cadastre uma atividade ou carregue o exemplo para ver sua primeira prioridade.'}</p></div>}
              {completed > 0 && <p className="fp-completed">{completed} de {tasks.length} tarefa(s) concluída(s). <button onClick={() => setTasks(old => old.map(t => ({ ...t, done: false })))} type="button">Restaurar tarefas</button></p>}
          </section>
        </section>

        <section className="fp-week-wrap" id="fp-week" aria-labelledby="fp-week-title">
          <div className="fp-section-heading">
            <div><span className="fp-section-index">03 / SEMANA DE ESTUDOS</span><h2>Sete dias, um plano possível.</h2><p>Blocos de estudo ajustáveis, sem sobrecarregar o dia.</p></div>
            <div className="fp-section-summary"><span>{dailyMinutes} min disponíveis / dia</span></div>
          </div>
          <section className="fp-card fp-week-panel" aria-labelledby="fp-week-title">
              <div className="fp-card-heading"><span className="fp-step">PASSO 03</span><h2 id="fp-week-title">Sua primeira semana</h2><p>Escolha quanto tempo consegue reservar por dia. O ritmo é seu.</p></div>
              <div className="fp-time-options" role="group" aria-label="Minutos disponíveis por dia">
                {howLong.map(n => <button className={dailyMinutes === n ? 'selected' : ''} key={n} type="button" aria-pressed={dailyMinutes === n} onClick={() => {setDailyMinutes(n);setShowPlan(false)}}>{n} min</button>)}
              </div>
              <button type="button" className="fp-primary fp-plan-button" disabled={!prioritized.length} onClick={() => setShowPlan(true)}>Gerar minha semana de estudos <span aria-hidden="true">↗</span></button>
              {showPlan && <>
                <div className="fp-week-summary" role="status">
                  <div><strong>{Math.round(plannedMinutes / 60 * 10) / 10} h</strong><span>de estudo distribuídas</span></div>
                  <div><strong>{dailyMinutes} min</strong><span>limite diário escolhido</span></div>
                  <div><strong>{unplannedMinutes} min</strong><span>fora da semana, se houver</span></div>
                </div>
                <div className="fp-week" aria-label="Plano de sete dias">
                  {Array.from({length:7}, (_,day) => {
                    const date = addDaysLocal(today, day)
                    const sessions = week.filter(s => s.date === date)
                    return <div className={`fp-day${day === 0 ? " fp-day-today" : ""}`} key={date}>
                      <div className="fp-day-head"><strong>{formatDay(date)}</strong><small>{day === 0 ? "HOJE" : `${sessions.reduce((sum, session) => sum + session.minutes, 0)} MIN`}</small></div>
                      <div className="fp-day-content">{sessions.length ? sessions.map((session,index) => {
                        const task = tasks.find(t => t.id === session.taskId)
                        return <p key={session.taskId+'-'+index}><span>{task?.title}</span><b>{session.minutes} min</b></p>
                      }) : <small>Sem tarefas sugeridas</small>}</div>
                    </div>
                  })}
                </div>
                <p className="fp-small">É um rascunho distribuído em blocos. Não substitui o calendário oficial nem seus compromissos. Tarefas que ultrapassarem a capacidade da semana permanecem pendentes.</p>
              </>}
          </section>
        </section>

        <footer className="fp-footer">
          <div className="fp-footer-brand"><span className="fp-footer-mark">M.</span><div><strong>MEDCID Planner</strong><small>Protótipo acadêmico · 1º período</small></div></div>
          <p>Demonstração interna com dados fictícios. Sem cadastro, armazenamento de atividades ou pesquisa com estudantes.</p>
          <a href="/">Voltar ao site do MEDCID</a>
        </footer>
      </main>
    </div>
  )
}
