import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppLayout } from '../layouts/AppLayout'
import { useAuth } from '../contexts/AuthContext'
import { ApiError } from '../services/apiClient'
import { candidaturaService } from '../services/candidaturaService'
import type { Painel, CandidaturaStatus } from '../types/candidatura'
import { STATUS_LABELS } from '../types/candidatura'
import { Feedback } from '../components/ui/Feedback'

const EMPTY_PANEL: Painel = {
  totalCandidaturas: 0,
  entrevistasRealizadas: 0,
  emAndamento: 0,
  candidaturasPorStatus: {},
}

const ACTIVE_STATUSES: CandidaturaStatus[] = [
  'BANCO_DE_TALENTOS', 'CANDIDATADA', 'ATIVIDADE_PENDENTE',
  'ATIVIDADE_REALIZADA', 'ENTREVISTADA', 'AGUARDANDO_RESULTADO',
]

export function PrivateAreaPage() {
  const { token } = useAuth()
  const [panel, setPanel] = useState<Painel>(EMPTY_PANEL)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    candidaturaService.consultarPainel(token)
      .then((data) => { if (active) setPanel(data) })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar o painel.')
      })
      .finally(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [token])

  return (
    <AppLayout title="Visão geral" description="Acompanhe o andamento da sua busca por oportunidades.">
      {error && <Feedback variant="error" title="Não foi possível carregar os indicadores">{error}</Feedback>}
      <section className="dashboard-stats" aria-label="Resumo das candidaturas">
        <article className="stat-card stat-card--primary"><span className="stat-card__label">Total de candidaturas</span><strong>{isLoading ? '—' : panel.totalCandidaturas}</strong><span className="stat-card__hint">Todas as vagas registradas</span></article>
        <article className="stat-card"><span className="stat-card__label">Em andamento</span><strong>{isLoading ? '—' : panel.emAndamento}</strong><span className="stat-card__hint">Processos ainda ativos</span></article>
        <article className="stat-card"><span className="stat-card__label">Entrevistas</span><strong>{isLoading ? '—' : panel.entrevistasRealizadas}</strong><span className="stat-card__hint">Candidaturas com entrevista</span></article>
      </section>

      <section className="dashboard-section">
        <div className="section-heading"><div><h2>Candidaturas por status</h2><p>Distribuição das oportunidades registradas.</p></div><Link className="text-link" to="/candidaturas">Ver todas <span aria-hidden="true">→</span></Link></div>
        <div className="status-overview">
          {ACTIVE_STATUSES.map((status) => (
            <div className="status-overview__row" key={status}>
              <span>{STATUS_LABELS[status]}</span>
              <strong>{isLoading ? '—' : panel.candidaturasPorStatus?.[status] ?? 0}</strong>
            </div>
          ))}
          <div className="status-overview__divider" />
          {(['PASSEI', 'NAO_PASSEI', 'VAGA_ENCERRADA', 'SUMIU', 'DESISTI'] as CandidaturaStatus[]).map((status) => (
            <div className="status-overview__row" key={status}>
              <span>{STATUS_LABELS[status]}</span>
              <strong>{isLoading ? '—' : panel.candidaturasPorStatus?.[status] ?? 0}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-callout">
        <div><span className="dashboard-callout__icon" aria-hidden="true">＋</span><div><h2>Organize sua próxima oportunidade</h2><p>Mantenha links, plataformas e atualizações de cada processo em um só lugar.</p></div></div>
        <Link className="primary-link-button" to="/candidaturas">Acessar candidaturas</Link>
      </section>
    </AppLayout>
  )
}
