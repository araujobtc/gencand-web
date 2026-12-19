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
          <img
            className="auth-brand__icon auth-brand__icon--light"
            src="/assets/brand/gencand-icon-light.svg"
            alt=""
            aria-hidden="true"
          />
          <img
            className="auth-brand__icon auth-brand__icon--dark"
            src="/assets/brand/gencand-icon-dark.svg"
            alt=""
            aria-hidden="true"
          />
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
