import { FormEvent, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signIn(event: FormEvent) {
    event.preventDefault()
    setMessage('')

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) return

    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        emailRedirectTo: window.location.origin,
      },
    })

    setMessage(
      error
        ? error.message
        : 'Enviamos um link de acesso para seu e-mail.',
    )
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  if (loading) {
    return <main className="shell">Carregando MEDCID…</main>
  }

  if (!session) {
    return (
      <main className="shell">
        <section className="hero">
          <span className="eyebrow">MEDCID · beta privado</span>
          <h1>Seu semestre, transformado em prioridade.</h1>
          <p>
            A fundação comercial começou. Entre com seu e-mail para acessar o
            ambiente autenticado.
          </p>

          <form className="auth-card" onSubmit={signIn}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="voce@exemplo.com"
              required
            />
            <button type="submit">Receber link de acesso</button>
            {message && <p className="message">{message}</p>}
          </form>
        </section>
      </main>
    )
  }

  return (
    <main className="shell">
      <section className="hero">
        <span className="eyebrow">MEDCID · ambiente autenticado</span>
        <h1>Hoje começa o produto comercial.</h1>
        <p>
          Sessão ativa para <strong>{session.user.email}</strong>.
          O próximo módulo será o onboarding acadêmico.
        </p>
        <button className="secondary" onClick={signOut}>
          Sair
        </button>
      </section>
    </main>
  )
}
