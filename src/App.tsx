import { FormEvent, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Dashboard from './features/Dashboard'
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
        emailRedirectTo: `${window.location.origin}/app`,
        shouldCreateUser: false,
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

  if (session) {
    return <Dashboard user={session.user} onSignOut={signOut} />
  }

  return (
    <main className="shell">
      <section className="hero">
        <span className="eyebrow">MEDCID · beta privado</span>
        <h1>Seu semestre, transformado em prioridade.</h1>
        <p>
          Organize provas e disciplinas. O MEDCID calcula o que merece sua
          atenção e evolui para um plano adaptativo conforme você estuda.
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
