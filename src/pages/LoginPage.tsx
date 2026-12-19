import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import { Feedback } from '../components/ui/Feedback'
import { AuthLayout } from '../layouts/AuthLayout'
import { useAuth } from '../contexts/AuthContext'

export function LoginPage() {
  const { login, isLoading, isAuthenticated, user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    try {
      await login({ email: email.trim(), password })
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Não foi possível entrar. Tente novamente.',
      )
    }
  }

  return (
    <AuthLayout
      title="Bem-vinda de volta"
      description="Entre para acompanhar suas candidaturas."
    >
      {isAuthenticated && user ? (
        <Feedback variant="success" title="Você já está autenticada">
          Sessão iniciada como {user.name}.
        </Feedback>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <Feedback variant="error">{error}</Feedback>}

          <div className="form-field">
            <label htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Senha</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <button className="auth-submit" type="submit" disabled={isLoading}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      )}
      {!isAuthenticated && (
        <p className="auth-switch">
          Ainda não tem uma conta? <Link to="/cadastro">Criar conta</Link>
        </p>
      )}
    </AuthLayout>
  )
}
