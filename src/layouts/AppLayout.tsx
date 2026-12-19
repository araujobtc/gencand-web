import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Modal } from '../components/ui/Modal'
import { ThemeToggle } from '../components/ui/ThemeToggle'

interface AppLayoutProps {
  title: string
  description: string
  children: ReactNode
}

export function AppLayout({ title, description, children }: AppLayoutProps) {
  const { logout, userName, userEmail } = useAuth()
  const navigate = useNavigate()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const initial = userName.trim().charAt(0).toLocaleUpperCase('pt-BR') || 'U'

  function handleLogout() {
    logout()
    setConfirmLogout(false)
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <NavLink className="app-brand" to="/app" aria-label="GenCand - painel">
          <img className="app-brand__logo--light" src="/assets/brand/gencand-icon-light.svg" alt="" />
          <img className="app-brand__logo--dark" src="/assets/brand/gencand-icon-dark.svg" alt="" />
          <span>gencand</span>
        </NavLink>
        <nav className="app-navigation" aria-label="Navegação principal">
          <NavLink to="/app" end className={({ isActive }) => isActive ? 'app-navigation__link is-active' : 'app-navigation__link'}><span aria-hidden="true">▦</span> Visão geral</NavLink>
          <NavLink to="/candidaturas" className={({ isActive }) => isActive ? 'app-navigation__link is-active' : 'app-navigation__link'}><span aria-hidden="true">▤</span> Candidaturas</NavLink>
          <NavLink to="/plataformas" className={({ isActive }) => isActive ? 'app-navigation__link is-active' : 'app-navigation__link'}><span aria-hidden="true">◎</span> Plataformas</NavLink>
          <span className="app-navigation__label">Organização</span>
          <NavLink to="/curriculos" className={({ isActive }) => isActive ? 'app-navigation__link is-active' : 'app-navigation__link'}><span aria-hidden="true">▧</span> Currículos</NavLink>
          <NavLink to="/configuracoes" className={({ isActive }) => isActive ? 'app-navigation__link is-active' : 'app-navigation__link'}><span aria-hidden="true">⚙</span> Configurações</NavLink>
        </nav>
        <div className="app-sidebar__footer">
          <span className="app-user-avatar" aria-hidden="true">{initial}</span>
          <div className="app-user-copy" title={userEmail || userName}><strong>{userName}</strong><span>Minha conta</span></div>
          <button className="app-logout" type="button" onClick={() => setConfirmLogout(true)}>Sair</button>
        </div>
      </aside>
      <main className="app-main">
        <header className="app-topbar">
          <div className="app-topbar__brand">
            <img className="app-topbar__logo--light" src="/assets/brand/gencand-icon-light.svg" alt="" />
            <img className="app-topbar__logo--dark" src="/assets/brand/gencand-icon-dark.svg" alt="" />
            <strong>gencand</strong>
          </div>
          <div className="app-topbar__actions">
            <ThemeToggle />
            <button className="app-logout app-logout--mobile" type="button" onClick={() => setConfirmLogout(true)}>Sair</button>
          </div>
        </header>
        <div className="app-content">
          <header className="page-heading">
            <div><p className="page-eyebrow">ORGANIZADOR DE CANDIDATURAS</p><h1>{title}</h1><p>{description}</p></div>
            <ThemeToggle />
          </header>
          {children}
        </div>
      </main>
      <Modal
        isOpen={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        title="Sair da sua conta?"
        description="Tem certeza de que deseja encerrar sua sessão no GenCand?"
        footer={<><button className="secondary-button" type="button" onClick={() => setConfirmLogout(false)}>Cancelar</button><button className="primary-button" type="button" onClick={handleLogout}>Sim, sair</button></>}
      >
        <p className="logout-dialog__message">Você precisará entrar novamente para acessar suas candidaturas.</p>
      </Modal>
    </div>
  )
}
