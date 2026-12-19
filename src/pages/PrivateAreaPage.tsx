import { useAuth } from '../contexts/AuthContext'

export function PrivateAreaPage() {
  const { user, logout } = useAuth()

  return (
    <main className="private-placeholder">
      <section>
        <img
          className="private-placeholder__logo private-placeholder__logo--light"
          src="/assets/brand/gencand-icon-light.svg"
          alt="GenCand"
        />
        <img
          className="private-placeholder__logo private-placeholder__logo--dark"
          src="/assets/brand/gencand-icon-dark.svg"
          alt="GenCand"
        />
        <h1>Bem-vinda{user?.name ? `, ${user.name}` : ''}!</h1>
        <p>Sua área de candidaturas estará disponível aqui em breve.</p>
        <button className="auth-submit" type="button" onClick={logout}>
          Sair da conta
        </button>
      </section>
    </main>
  )
}
