import { useAuth } from '../contexts/AuthContext'

export function PrivateAreaPage() {
  const { user, logout } = useAuth()

  return (
    <main className="private-placeholder">
      <section>
        <span className="private-placeholder__brand">gencand</span>
        <h1>Bem-vinda{user?.name ? `, ${user.name}` : ''}!</h1>
        <p>Sua área de candidaturas estará disponível aqui em breve.</p>
        <button className="auth-submit" type="button" onClick={logout}>
          Sair da conta
        </button>
      </section>
    </main>
  )
}
