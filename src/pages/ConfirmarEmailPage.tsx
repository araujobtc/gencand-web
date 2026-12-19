import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Feedback } from '../components/ui/Feedback'
import { AuthLayout } from '../layouts/AuthLayout'
import { ApiError } from '../services/apiClient'
import { authService } from '../services/authService'

export function ConfirmarEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''
  const requestStarted = useRef(false)
  const [isConfirming, setIsConfirming] = useState(Boolean(token))
  const [isResending, setIsResending] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!token || requestStarted.current) return

    requestStarted.current = true

    authService
      .confirmEmail({ token })
      .then((response) => {
        setSuccess(response.mensagem || 'E-mail confirmado. Você já pode entrar no GenCand.')
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof ApiError
            ? cause.message
            : 'Não foi possível confirmar seu e-mail. Solicite um novo link.',
        )
      })
      .finally(() => setIsConfirming(false))
  }, [token])

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsResending(true)

    try {
      const response = await authService.resendConfirmation({ email: email.trim() })
      setSuccess(
        response.mensagem ||
          'Se houver uma conta pendente para esse e-mail, enviaremos um novo link de confirmação.',
      )
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Não foi possível solicitar um novo link. Tente novamente.',
      )
    } finally {
      setIsResending(false)
    }
  }

  return (
    <AuthLayout
      title="Confirme seu e-mail"
      description="Estamos verificando o endereço de e-mail da sua conta."
    >
      {isConfirming && (
        <Feedback variant="info">Confirmando seu endereço de e-mail...</Feedback>
      )}

      {success && (
        <Feedback variant="success" title="Tudo certo">
          {success}
        </Feedback>
      )}

      {error && <Feedback variant="error">{error}</Feedback>}

      {!success && !isConfirming && (
        <form className="auth-form" onSubmit={handleResend}>
          <p>
            {token
              ? 'O link não funcionou ou expirou? Informe seu e-mail para receber uma nova confirmação.'
              : 'O link de confirmação não foi encontrado. Informe seu e-mail para receber um novo link.'}
          </p>

          <div className="form-field">
            <label htmlFor="confirmation-email">E-mail</label>
            <input
              id="confirmation-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              required
            />
          </div>

          <button className="auth-submit" type="submit" disabled={isResending}>
            {isResending ? 'Enviando...' : 'Reenviar confirmação'}
          </button>
        </form>
      )}

      <p className="auth-switch">
        <Link to="/login">{success ? 'Ir para o login' : 'Voltar para o login'}</Link>
      </p>
    </AuthLayout>
  )
}
