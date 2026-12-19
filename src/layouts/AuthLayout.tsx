import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
}

export function AuthLayout({
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" to="/" aria-label="GenCand - página inicial">
          <span className="auth-brand__mark" aria-hidden="true">G</span>
          <span>gencand</span>
        </Link>

        <header className="auth-card__header">
          <h1 id="auth-title">{title}</h1>
          <p>{description}</p>
        </header>

        {children}

        <footer className="auth-card__footer">
          Organize sua busca. Acompanhe cada conquista.
        </footer>
      </section>
    </main>
  )
}
