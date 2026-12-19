import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../layouts/AuthLayout'
import { Feedback } from '../components/ui/Feedback'
import { ApiError } from '../services/apiClient'
import { authService } from '../services/authService'

export function RecuperarSenhaPage() {
  const [email, setEmail] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setSuccess(''); setIsSending(true)
    try {
      const response = await authService.requestPasswordReset({ email: email.trim() })
      setSuccess(response.mensagem || 'Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.')
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível solicitar a recuperação. Tente novamente.')
    } finally { setIsSending(false) }
  }
  return <AuthLayout title="Recuperar senha" description="Informe seu e-mail para receber um link de recuperação.">
    {success ? <Feedback variant="success" title="Solicitação recebida">{success}</Feedback> : <form className="auth-form" onSubmit={handleSubmit}>
      {error && <Feedback variant="error">{error}</Feedback>}
      <div className="form-field"><label htmlFor="recovery-email">E-mail</label><input id="recovery-email" name="email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} maxLength={254} required /></div>
      <button className="auth-submit" type="submit" disabled={isSending}>{isSending ? 'Enviando...' : 'Enviar link de recuperação'}</button>
    </form>}
    <p className="auth-switch"><Link to="/login">Voltar para o login</Link></p>
  </AuthLayout>
}