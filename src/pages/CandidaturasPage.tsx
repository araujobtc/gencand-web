import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../layouts/AppLayout'
import { useAuth } from '../contexts/AuthContext'
import { ApiError } from '../services/apiClient'
import { candidaturaService, type CandidaturaRequest } from '../services/candidaturaService'
import type { Candidatura, CandidaturaStatus, Pagina, Plataforma } from '../types/candidatura'
import { CANDIDATURA_STATUSES, STATUS_LABELS } from '../types/candidatura'
import { Feedback } from '../components/ui/Feedback'
import { Modal } from '../components/ui/Modal'
import { CandidaturaDetalheModal } from '../components/CandidaturaDetalheModal'
import { configuracaoService } from '../services/configuracaoService'

const EMPTY_PAGE: Pagina<Candidatura> = { content: [], totalElements: 0, totalPages: 0, number: 0, size: 20 }
const today = () => new Date().toLocaleDateString('en-CA')

function formatDate(value: string) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
}

function statusClass(status: CandidaturaStatus | null) {
  if (!status) return 'status-badge status-badge--empty'
  if (status === 'PASSEI') return 'status-badge status-badge--success'
  if (['NAO_PASSEI', 'DESISTI', 'VAGA_ENCERRADA', 'SUMIU'].includes(status)) return 'status-badge status-badge--muted'
  if (status === 'ENTREVISTADA') return 'status-badge status-badge--interview'
  return 'status-badge status-badge--active'
}

interface CandidaturaFormProps {
  initial?: Candidatura
  platforms: Plataforma[]
  onClose: () => void
  onSave: (data: CandidaturaRequest) => Promise<void>
}

function CandidaturaForm({ initial, platforms, onClose, onSave }: CandidaturaFormProps) {
  const [titulo, setTitulo] = useState(initial?.titulo ?? '')
  const [empresa, setEmpresa] = useState(initial?.empresa ?? '')
  const [link, setLink] = useState(initial?.link ?? '')
  const [plataformaId, setPlataformaId] = useState(initial?.plataformaId ?? '')
  const [dataCandidatura, setDataCandidatura] = useState(initial?.dataCandidatura ?? today())
  const [observacao, setObservacao] = useState(initial?.observacao ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSave({
        titulo: titulo.trim(),
        empresa: empresa.trim(),
        link: link.trim() || null,
        plataformaId: plataformaId || null,
        dataCandidatura,
        observacao: observacao.trim() || null,
      })
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível salvar a candidatura.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={initial ? 'Editar candidatura' : 'Nova candidatura'}
      description="Registre os dados principais da oportunidade."
      footer={<><button className="secondary-button" type="button" onClick={onClose} disabled={saving}>Cancelar</button><button className="primary-button" type="submit" form="candidatura-form" disabled={saving}>{saving ? 'Salvando…' : 'Salvar candidatura'}</button></>}
    >
      <form id="candidatura-form" className="data-form" onSubmit={submit}>
        {error && <Feedback variant="error">{error}</Feedback>}
        <div className="form-field"><label htmlFor="job-title">Título da vaga *</label><input id="job-title" value={titulo} onChange={event => setTitulo(event.target.value)} maxLength={255} required autoFocus /></div>
        <div className="form-field"><label htmlFor="job-company">Empresa *</label><input id="job-company" value={empresa} onChange={event => setEmpresa(event.target.value)} maxLength={255} required /></div>
        <div className="form-field"><label htmlFor="job-link">Link da vaga</label><input id="job-link" type="url" value={link} onChange={event => setLink(event.target.value)} maxLength={2048} placeholder="https://…" /></div>
        <div className="form-grid">
          <div className="form-field"><label htmlFor="job-platform">Plataforma</label><select id="job-platform" value={plataformaId} onChange={event => setPlataformaId(event.target.value)}><option value="">Reconhecer pelo link automaticamente</option>{platforms.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}</select><small className="field-hint">Se o domínio for reconhecido, a plataforma será preenchida automaticamente.</small></div>
          <div className="form-field"><label htmlFor="job-date">Data da candidatura *</label><input id="job-date" type="date" value={dataCandidatura} onChange={event => setDataCandidatura(event.target.value)} required /></div>
        </div>
        <div className="form-field"><label htmlFor="job-notes">Observações</label><textarea id="job-notes" value={observacao} onChange={event => setObservacao(event.target.value)} maxLength={10000} rows={4} placeholder="Anotações sobre a vaga ou o processo seletivo…" /></div>
      </form>
    </Modal>
  )
}

export function CandidaturasPage() {
  const { token } = useAuth()
  const [page, setPage] = useState(EMPTY_PAGE)
  const [platforms, setPlatforms] = useState<Plataforma[]>([])
  const [status, setStatus] = useState('')
  const [platformId, setPlatformId] = useState('')
  const [periodType, setPeriodType] = useState('all')
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [periodNumber, setPeriodNumber] = useState(String(new Date().getMonth() + 1))
  const [search, setSearch] = useState('')
  const [pageNumber, setPageNumber] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Candidatura | undefined>()
  const [selected, setSelected] = useState<Candidatura | null>(null)

  useEffect(() => {
    if (!token) return
    let active = true
    candidaturaService.listarPlataformas(token)
      .then(items => { if (active) setPlatforms(items.filter(item => !item.oculta)) })
      .catch(() => { if (active) setPlatforms([]) })
    return () => { active = false }
  }, [token])

  useEffect(() => { if (!token) return; let active = true; configuracaoService.consultar(token).then(c => { if (!active) return; setPeriodType(c.periodoPadrao === 'ANO' ? 'year' : c.periodoPadrao === 'SEMESTRE' ? 'semester' : 'month'); setPeriodNumber(c.periodoPadrao === 'SEMESTRE' ? (new Date().getMonth() < 6 ? '1' : '2') : String(new Date().getMonth()+1)); }).catch(() => {}); return () => { active = false } }, [token])

  const loadCandidaturas = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    setError('')
    try {
      const filters: { status?: CandidaturaStatus; plataformaId?: string; ano?: number; mes?: number; semestre?: number; page: number; size: number } = { page: pageNumber, size: 20 }
      if (status) filters.status = status as CandidaturaStatus
      if (platformId) filters.plataformaId = platformId
      if (periodType !== 'all') {
        filters.ano = Number(year)
        if (periodType === 'month') filters.mes = Number(periodNumber)
        if (periodType === 'semester') filters.semestre = Number(periodNumber)
      }
      setPage(await candidaturaService.listar(filters, token))
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar as candidaturas.')
    } finally {
      setIsLoading(false)
    }
  }, [token, status, platformId, periodType, year, periodNumber, pageNumber])

  useEffect(() => { void loadCandidaturas() }, [loadCandidaturas])

  const visibleItems = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR')
    if (!term) return page.content
    return page.content.filter(item => [item.titulo, item.empresa, item.plataformaNome ?? ''].some(value => value.toLocaleLowerCase('pt-BR').includes(term)))
  }, [page.content, search])

  function updateFilter(setter: (value: string) => void, value: string) {
    setter(value)
    setPageNumber(0)
  }

  async function saveCandidatura(data: CandidaturaRequest) {
    if (!token) return
    if (editing) await candidaturaService.atualizar(editing.id, data, token)
    else { const criada = await candidaturaService.criar(data, token); setSelected(criada) }
    setFormOpen(false)
    setEditing(undefined)
    await loadCandidaturas()
  }

  const closeForm = useCallback(() => { setFormOpen(false); setEditing(undefined) }, [])

  return (
    <AppLayout title="Candidaturas" description="Todas as suas oportunidades, organizadas em um só lugar.">
      <div className="page-actions"><button className="primary-button" type="button" onClick={() => { setEditing(undefined); setFormOpen(true) }}>+ Nova candidatura</button></div>
      <section className="list-toolbar" aria-label="Filtros de candidaturas">
        <div className="list-toolbar__search"><label htmlFor="candidatura-search">Buscar</label><input id="candidatura-search" type="search" placeholder="Empresa, vaga ou plataforma" value={search} onChange={event => setSearch(event.target.value)} /></div>
        <div className="list-toolbar__filters">
          <div className="filter-field"><label htmlFor="filter-status">Status</label><select id="filter-status" value={status} onChange={event => updateFilter(setStatus, event.target.value)}><option value="">Todos os status</option>{CANDIDATURA_STATUSES.map(item => <option key={item} value={item}>{STATUS_LABELS[item]}</option>)}</select></div>
          <div className="filter-field"><label htmlFor="filter-platform">Plataforma</label><select id="filter-platform" value={platformId} onChange={event => updateFilter(setPlatformId, event.target.value)}><option value="">Todas as plataformas</option>{platforms.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></div>
          <div className="filter-field"><label htmlFor="filter-period">Período</label><select id="filter-period" value={periodType} onChange={event => updateFilter(setPeriodType, event.target.value)}><option value="all">Todo o período</option><option value="month">Mês</option><option value="semester">Semestre</option><option value="year">Ano</option></select></div>
          {periodType !== 'all' && <div className="filter-field"><label htmlFor="filter-year">Ano</label><select id="filter-year" value={year} onChange={event => updateFilter(setYear, event.target.value)}>{Array.from({ length: 8 }, (_, index) => String(new Date().getFullYear() - index)).map(item => <option key={item}>{item}</option>)}</select></div>}
          {periodType === 'month' && <div className="filter-field"><label htmlFor="filter-month">Mês</label><select id="filter-month" value={periodNumber} onChange={event => updateFilter(setPeriodNumber, event.target.value)}>{Array.from({ length: 12 }, (_, index) => index + 1).map(item => <option key={item} value={item}>{new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date(2026, item - 1, 1))}</option>)}</select></div>}
          {periodType === 'semester' && <div className="filter-field"><label htmlFor="filter-semester">Semestre</label><select id="filter-semester" value={periodNumber} onChange={event => updateFilter(setPeriodNumber, event.target.value)}><option value="1">1º semestre</option><option value="2">2º semestre</option></select></div>}
        </div>
      </section>
      <div className="list-summary"><span>{isLoading ? 'Carregando candidaturas…' : `${page.totalElements} ${page.totalElements === 1 ? 'candidatura encontrada' : 'candidaturas encontradas'}`}</span><span>Ordenadas pela data mais recente</span></div>
      {error && <Feedback variant="error" title="Falha ao buscar candidaturas">{error}</Feedback>}
      <section className="candidature-list" aria-label="Lista de candidaturas" aria-busy={isLoading}>
        {!isLoading && visibleItems.length === 0 && !error && <div className="empty-state"><span className="empty-state__icon" aria-hidden="true">⌕</span><h2>{search ? 'Nenhum resultado para essa busca' : 'Sua lista está vazia'}</h2><p>{search ? 'Tente outro termo ou ajuste os filtros.' : 'Quando você registrar uma candidatura, ela aparecerá aqui.'}</p>{!search && <button className="primary-button" type="button" onClick={() => setFormOpen(true)}>Registrar primeira candidatura</button>}</div>}
        {visibleItems.map(item => (
          <article className="candidature-card" key={item.id}>
            <div className="candidature-card__main">
              <div className="candidature-card__heading"><div><h2>{item.titulo}</h2><p>{item.empresa}</p></div><span className={statusClass(item.status)}>{item.status ? STATUS_LABELS[item.status] : 'Sem status'}</span></div>
              <div className="candidature-card__meta"><span>▧ {item.plataformaNome ?? 'Plataforma não informada'}</span><span>◷ Candidatura em {formatDate(item.dataCandidatura)}</span></div>
              {item.observacao && <p className="candidature-card__note">{item.observacao}</p>}
            </div>
            <div className="candidature-card__actions">
              {item.link && <a className="candidature-card__open" href={item.link} target="_blank" rel="noreferrer">Abrir vaga ↗</a>}
              <button className="text-button" type="button" onClick={() => setSelected(item)}>Detalhes</button>
              <button className="text-button" type="button" onClick={() => { setEditing(item); setFormOpen(true) }}>Editar</button>
              <button className="text-button" type="button" onClick={async () => { if (!token) return; try { if (item.oculta) await candidaturaService.restaurar(item.id, token); else await candidaturaService.ocultar(item.id, token); await loadCandidaturas() } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível alterar a visibilidade.') } }}>{item.oculta ? 'Restaurar' : 'Arquivar'}</button>
              <button className="text-button text-button--danger" type="button" onClick={async () => { if (!token || !window.confirm('Excluir esta candidatura permanentemente? Esta ação não pode ser desfeita.')) return; try { await candidaturaService.excluir(item.id, token); await loadCandidaturas() } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível excluir a candidatura.') } }}>Excluir</button>
            </div>
          </article>
        ))}
      </section>
      {page.totalPages > 1 && <nav className="pagination" aria-label="Paginação"><button type="button" disabled={pageNumber <= 0 || isLoading} onClick={() => setPageNumber(value => value - 1)}>Anterior</button><span>Página {pageNumber + 1} de {page.totalPages}</span><button type="button" disabled={pageNumber + 1 >= page.totalPages || isLoading} onClick={() => setPageNumber(value => value + 1)}>Próxima</button></nav>}
      {selected && <CandidaturaDetalheModal candidatura={selected} onClose={()=>setSelected(null)} onChanged={async()=>{await loadCandidaturas()}} />}
      {formOpen && <CandidaturaForm key={editing?.id ?? 'new'} initial={editing} platforms={platforms} onClose={closeForm} onSave={saveCandidatura} />}
    </AppLayout>
  )
}
