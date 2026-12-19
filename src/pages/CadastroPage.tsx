import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import { authService } from '../services/authService'
import type { AuthMessageResponse } from '../types/auth'
import { Feedback } from '../components/ui/Feedback'
import { PasswordInput } from '../components/ui/PasswordInput'
import { AuthLayout } from '../layouts/AuthLayout'

export function CadastroPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (password !== passwordConfirmation) {
      setError('As senhas não coincidem.')
      return
    }

    setIsLoading(true)

    try {
      const response = await authService.register({
        nome: name.trim(),
        email: email.trim(),
        senha: password,
      }) as AuthMessageResponse
      setSuccess(response.mensagem || 'Se os dados forem válidos, enviaremos um link para confirmar seu e-mail.')
      setPassword('')
      setPasswordConfirmation('')
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Não foi possível concluir o cadastro. Tente novamente.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Crie sua conta"
      description="Comece a organizar suas candidaturas em um só lugar."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <Feedback variant="error">{error}</Feedback>}
        {success && (
          <Feedback variant="success" title="Solicitação recebida">
            {success}
          </Feedback>
        )}

        <div className="form-field">
          <label htmlFor="register-name">Nome completo</label>
          <input
            id="register-name"
            name="nome"
            type="text"
            autoComplete="name"
            placeholder="Como podemos chamar você?"
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={2}
            maxLength={120}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="register-email">E-mail</label>
          <input
            id="register-email"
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

        <PasswordInput
          id="register-password"
          name="password"
          label="Senha"
          value={password}
          onChange={setPassword}
          placeholder="Crie uma senha com pelo menos 8 caracteres"
          minLength={8}
          maxLength={72}
        />

        <PasswordInput
          id="register-password-confirmation"
          name="passwordConfirmation"
          label="Confirme sua senha"
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          placeholder="Digite a senha novamente"
          minLength={8}
          maxLength={72}
        />

        <button className="auth-submit" type="submit" disabled={isLoading}>
          {isLoading ? 'Criando conta...' : 'Criar conta'}
        </button>
      </form>

      <p className="auth-switch">
        Já tem uma conta? <Link to="/login">Entrar</Link>
      </p>
    </AuthLayout>
  )
}
