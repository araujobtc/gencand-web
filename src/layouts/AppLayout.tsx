import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface AppLayoutProps {
  title: string
  description: string
  children: ReactNode
}

export function AppLayout({ title, description, children }: AppLayoutProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <NavLink className="app-brand" to="/app" aria-label="GenCand - painel">
          <img src="/assets/brand/gencand-icon-light.svg" alt="" />
          <span>gencand</span>
        </NavLink>
        <nav className="app-navigation" aria-label="Navegação principal">
          <NavLink to="/app" end className={({ isActive }) => isActive ? 'app-navigation__link is-active' : 'app-navigation__link'}>
            <span aria-hidden="true">▦</span> Visão geral
          </NavLink>
          <NavLink to="/candidaturas" className={({ isActive }) => isActive ? 'app-navigation__link is-active' : 'app-navigation__link'}>
            <span aria-hidden="true">▤</span> Candidaturas
          </NavLink>
          <span className="app-navigation__label">Em breve</span>
          <span className="app-navigation__disabled">Plataformas</span>
          <span className="app-navigation__disabled">Currículos</span>
          <span className="app-navigation__disabled">Configurações</span>
        </nav>
        <div className="app-sidebar__footer">
          <span className="app-user-avatar" aria-hidden="true">G</span>
          <div className="app-user-copy"><strong>Sua conta</strong><span>GenCand</span></div>
          <button className="app-logout" type="button" onClick={handleLogout} aria-label="Sair da conta" title="Sair da conta">↗</button>
        </div>
      </aside>

      <main className="app-main">
        <header className="app-topbar">
          <div className="app-topbar__brand">
            <img src="/assets/brand/gencand-icon-light.svg" alt="" />
            <strong>gencand</strong>
          </div>
          <button className="app-logout app-logout--mobile" type="button" onClick={handleLogout}>Sair</button>
        </header>
        <div className="app-content">
          <header className="page-heading">
            <div><p className="page-eyebrow">ORGANIZADOR DE CANDIDATURAS</p><h1>{title}</h1><p>{description}</p></div>
          </header>
          {children}
        </div>
      </main>
    </div>
  )
}
