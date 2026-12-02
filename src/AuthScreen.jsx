import { useState } from 'react'
import { supabase } from './supabase.js'

function confirmationFailed() {
  const url = new URL(window.location.href)
  return url.searchParams.has('error_code') || new URLSearchParams(url.hash.slice(1)).has('error_code')
}

export default function AuthScreen({ onLocal }) {
  const [signup, setSignup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(() => confirmationFailed()
    ? 'This confirmation link could not be used. Try signing up again for a new link.' : '')

  async function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const credentials = { email: fields.get('email').trim(), password: fields.get('password') }
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const redirect = new URL(window.location.href)
      redirect.search = ''
      redirect.hash = ''
      const { data, error: failure } = signup
        ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: redirect.href } })
        : await supabase.auth.signInWithPassword(credentials)
      if (failure) {
        setError(failure.message)
      } else if (signup && !data.session) {
        setMessage('If confirmation is needed, check your email for a link, then sign in.')
      }
    } catch {
      setError('Could not reach Supabase. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-screen">
      <section className="panel dashboard-panel">
        <div className="brand"><span aria-hidden="true">↗</span>SkillLog</div>
        <h1>{signup ? 'Create your account' : 'Sign in'}</h1>
        {supabase ? (
          <>
            <form className="library-form auth-form" onSubmit={submit}>
              <label>Email
                <input type="email" name="email" autoComplete="email" required disabled={busy} />
              </label>
              <label>Password
                <input type="password" name="password" autoComplete={signup ? 'new-password' : 'current-password'}
                  minLength={signup ? 6 : undefined} required disabled={busy} />
              </label>
              <button type="submit" className="primary" disabled={busy}>
                {busy ? 'Please wait…' : signup ? 'Sign up' : 'Sign in'}
              </button>
            </form>
            <button type="button" className="secondary" disabled={busy}
              onClick={() => { setSignup(!signup); setError(''); setMessage('') }}>
              {signup ? 'Back to sign in' : 'Create an account'}
            </button>
          </>
        ) : <p>Cloud sign-in is unavailable. Check the Supabase environment configuration.</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <button type="button" className="secondary" disabled={busy} onClick={onLocal}>
          Continue locally
        </button>
      </section>
    </main>
  )
}