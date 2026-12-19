import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../layouts/AuthLayout'
import { Feedback } from '../components/ui/Feedback'
import { ApiError } from '../services/apiClient'
import { authService } from '../services/authService'

export function RedefinirSenhaPage() {
  const [params] = useSearchParams()
  const token = params.get('token')?.trim() ?? ''
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('')
    if (!token) { setError('O link de recuperação está incompleto. Solicite um novo link.'); return }
    if (password !== confirmation) { setError('As senhas não coincidem.'); return }
    setIsSaving(true)
    try {
      const response = await authService.resetPassword({ token, novaSenha: password })
      setSuccess(response.mensagem || 'Senha alterada com sucesso. Faça login com a nova senha.')
      setPassword(''); setConfirmation('')
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível redefinir sua senha. Solicite um novo link.')
    } finally { setIsSaving(false) }
  }
  return <AuthLayout title="Criar nova senha" description="Escolha uma senha nova para acessar sua conta.">
    {success ? <Feedback variant="success" title="Senha atualizada">{success}</Feedback> : <form className="auth-form" onSubmit={handleSubmit}>
      {error && <Feedback variant="error">{error}</Feedback>}
      {!token && <Feedback variant="warning">O link não contém um token válido. Solicite uma nova recuperação.</Feedback>}
      <div className="form-field"><label htmlFor="new-password">Nova senha</label><input id="new-password" type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} minLength={8} maxLength={72} required disabled={!token} /></div>
      <div className="form-field"><label htmlFor="confirm-password">Confirme a nova senha</label><input id="confirm-password" type="password" autoComplete="new-password" value={confirmation} onChange={event => setConfirmation(event.target.value)} minLength={8} maxLength={72} required disabled={!token} /></div>
      <button className="auth-submit" type="submit" disabled={isSaving || !token}>{isSaving ? 'Salvando...' : 'Redefinir senha'}</button>
    </form>}
    <p className="auth-switch"><Link to="/login">{success ? 'Entrar com a nova senha' : 'Voltar para o login'}</Link></p>
  </AuthLayout>
}