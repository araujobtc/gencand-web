import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { AppLayout } from '../layouts/AppLayout'
import { useAuth } from '../contexts/AuthContext'
import { ApiError } from '../services/apiClient'
import { candidaturaService, type PlataformaRequest } from '../services/candidaturaService'
import type { Plataforma } from '../types/candidatura'
import { Feedback } from '../components/ui/Feedback'
import { Modal } from '../components/ui/Modal'

interface PlataformaFormProps {
  initial?: Plataforma
  onClose: () => void
  onSave: (data: PlataformaRequest) => Promise<void>
}

function PlataformaForm({ initial, onClose, onSave }: PlataformaFormProps) {
  const [nome, setNome] = useState(initial?.nome ?? '')
  const [dominio, setDominio] = useState(initial?.dominio ?? '')
  const [link, setLink] = useState(initial?.link ?? '')
  const [observacao, setObservacao] = useState(initial?.observacao ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSave({ nome: nome.trim(), dominio: dominio.trim() || null, link: link.trim() || null, observacao: observacao.trim() || null })
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível salvar a plataforma.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={initial ? 'Editar plataforma' : 'Nova plataforma'} description="Guarde os sites em que você encontra ou acompanha oportunidades." footer={<><button className="secondary-button" type="button" onClick={onClose} disabled={saving}>Cancelar</button><button className="primary-button" type="submit" form="platform-form" disabled={saving}>{saving ? 'Salvando…' : 'Salvar plataforma'}</button></>}>
      <form id="platform-form" className="data-form" onSubmit={submit}>
        {error && <Feedback variant="error">{error}</Feedback>}
        <div className="form-field"><label htmlFor="platform-name">Nome *</label><input id="platform-name" value={nome} onChange={event => setNome(event.target.value)} maxLength={120} placeholder="Ex.: LinkedIn" required autoFocus /></div>
        <div className="form-field"><label htmlFor="platform-domain">Domínio</label><input id="platform-domain" value={dominio} onChange={event => setDominio(event.target.value)} maxLength={255} placeholder="Ex.: linkedin.com" /></div>
        <div className="form-field"><label htmlFor="platform-url">Link</label><input id="platform-url" type="url" value={link} onChange={event => setLink(event.target.value)} maxLength={2048} placeholder="https://…" /></div>
        <div className="form-field"><label htmlFor="platform-notes">Observações sobre o processo</label><textarea id="platform-notes" value={observacao} onChange={event => setObservacao(event.target.value)} maxLength={5000} rows={4} placeholder="Como funciona o processo seletivo nesta plataforma…" /></div>
      </form>
    </Modal>
  )
}

export function PlataformasPage() {
  const { token } = useAuth()
  const [items, setItems] = useState<Plataforma[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Plataforma | undefined>()
  const [showHidden, setShowHidden] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      setItems(await candidaturaService.listarPlataformas(token, true))
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar as plataformas.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { void load() }, [load])

  const closeForm = useCallback(() => { setFormOpen(false); setEditing(undefined) }, [])

  async function save(data: PlataformaRequest) {
    if (!token) return
    if (editing) await candidaturaService.atualizarPlataforma(editing.id, data, token)
    else await candidaturaService.criarPlataforma(data, token)
    setNotice(editing ? 'Plataforma atualizada.' : 'Plataforma cadastrada.')
    closeForm()
    await load()
  }

  async function toggleVisibility(item: Plataforma) {
    if (!token) return
    setError('')
    setNotice('')
    try {
      if (item.oculta) await candidaturaService.restaurarPlataforma(item.id, token)
      else await candidaturaService.ocultarPlataforma(item.id, token)
      setNotice(item.oculta ? 'Plataforma restaurada.' : 'Plataforma arquivada. Ela não aparecerá nos formulários de candidatura.')
      await load()
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível atualizar a plataforma.')
    }
  }

  const visibleItems = items.filter(item => showHidden || !item.oculta)

  return (
    <AppLayout title="Plataformas" description="Organize os sites e serviços em que você acompanha oportunidades.">
      <div className="page-actions"><label className="toggle-filter"><input type="checkbox" checked={showHidden} onChange={event => setShowHidden(event.target.checked)} /> Mostrar arquivadas</label><button className="primary-button" type="button" onClick={() => { setEditing(undefined); setFormOpen(true) }}>+ Nova plataforma</button></div>
      {notice && <Feedback variant="success">{notice}</Feedback>}
      {error && <Feedback variant="error" title="Não foi possível concluir a operação">{error}</Feedback>}
      {loading ? <div className="empty-state" role="status">Carregando plataformas…</div> : visibleItems.length === 0 ? (
        <div className="empty-state"><span className="empty-state__icon" aria-hidden="true">◎</span><h2>{showHidden ? 'Nenhuma plataforma cadastrada' : 'Nenhuma plataforma ativa'}</h2><p>Cadastre sites como LinkedIn, Gupy e Indeed para associá-los às suas candidaturas.</p><button className="primary-button" type="button" onClick={() => setFormOpen(true)}>Cadastrar plataforma</button></div>
      ) : (
        <section className="platform-list" aria-label="Plataformas cadastradas">
          {visibleItems.map(item => (
            <article className={item.oculta ? 'platform-card platform-card--hidden' : 'platform-card'} key={item.id}>
              <div className="platform-card__main"><div className="platform-card__heading"><h2>{item.nome}</h2>{item.oculta && <span className="status-badge status-badge--muted">Arquivada</span>}</div>{item.dominio && <p className="platform-card__domain">{item.dominio}</p>}{item.observacao && <p className="platform-card__notes">{item.observacao}</p>}{item.link && <a className="platform-card__link" href={item.link} target="_blank" rel="noreferrer">{item.link} ↗</a>}</div>
              <div className="platform-card__actions"><button className="text-button" type="button" onClick={() => { setEditing(item); setFormOpen(true) }}>Editar</button><button className="text-button" type="button" onClick={() => void toggleVisibility(item)}>{item.oculta ? 'Restaurar' : 'Arquivar'}</button><button className="text-button text-button--danger" type="button" onClick={async () => { if (!token) return; const escolha = window.prompt("Ao excluir a plataforma, o que fazer com as candidaturas vinculadas?\n1 - Manter candidaturas\n2 - Ocultar candidaturas\n3 - Excluir candidaturas\n\nDigite 1, 2 ou 3.", "1"); const estrategia = escolha === "2" ? "OCULTAR_CANDIDATURAS" : escolha === "3" ? "EXCLUIR_CANDIDATURAS" : escolha === "1" ? "MANTER_CANDIDATURAS" : null; if (!estrategia) return; if (estrategia === "EXCLUIR_CANDIDATURAS" && !window.confirm("Isso também excluirá todas as candidaturas vinculadas. Continuar?")) return; try { await candidaturaService.excluirPlataforma(item.id, estrategia, token); setNotice("Plataforma excluída."); await load() } catch (cause) { setError(cause instanceof ApiError ? cause.message : "Não foi possível excluir a plataforma.") } }}>Excluir</button></div>
            </article>
          ))}
        </section>
      )}
      {formOpen && <PlataformaForm key={editing?.id ?? 'new'} initial={editing} onClose={closeForm} onSave={save} />}
    </AppLayout>
  )
}
