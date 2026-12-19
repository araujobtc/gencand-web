import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { ApiError } from '../services/apiClient'
import { candidaturaService, type Contato, type Entrevista, type HistoricoStatus } from '../services/candidaturaService'
import type { Candidatura, CandidaturaStatus } from '../types/candidatura'
import { CANDIDATURA_STATUSES, STATUS_LABELS } from '../types/candidatura'
import { Feedback } from './ui/Feedback'
import { Modal } from './ui/Modal'

type Props = { candidatura: Candidatura; onClose: () => void; onChanged: () => Promise<void> }
const dateTime = (value: string) => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
const durationOptions = [{value:15,label:'15 minutos'},{value:30,label:'30 minutos'},{value:60,label:'1 hora'},{value:120,label:'2 horas'},{value:1440,label:'1 dia'},{value:2880,label:'2 dias'},{value:10080,label:'1 semana'}]

export function CandidaturaDetalheModal({ candidatura, onClose, onChanged }: Props) {
  const { token } = useAuth()
  const [tab, setTab] = useState<'status'|'entrevistas'|'contatos'>('status')
  const [status, setStatus] = useState<CandidaturaStatus | ''>(candidatura.status ?? '')
  const [history, setHistory] = useState<HistoricoStatus[]>([])
  const [interviews, setInterviews] = useState<Entrevista[]>([])
  const [contacts, setContacts] = useState<Contato[]>([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [interviewOpen, setInterviewOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [tipo, setTipo] = useState('RH')
  const [tipoDetalhe, setTipoDetalhe] = useState('')
  const [dataHora, setDataHora] = useState('')
  const [plataforma, setPlataforma] = useState('MEET')
  const [plataformaDetalhe, setPlataformaDetalhe] = useState('')
  const [link, setLink] = useState('')
  const [endereco, setEndereco] = useState('')
  const [nomeContato, setNomeContato] = useState('')
  const [cargo, setCargo] = useState('')
  const [email, setEmail] = useState('')
  const [telefone, setTelefone] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [observacao, setObservacao] = useState('')
  const [suggestions, setSuggestions] = useState<Contato[]>([])
  const [selectedContact, setSelectedContact] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!token) return
    try {
      const [h, i, c] = await Promise.all([
        candidaturaService.historico(candidatura.id, token),
        candidaturaService.listarEntrevistas(candidatura.id, token),
        candidaturaService.listarContatos(candidatura.id, token),
      ])
      setHistory(h); setInterviews(i); setContacts(c)
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar os detalhes.')
    }
  }, [token, candidatura.id])
  useEffect(() => { void load() }, [load])

  async function updateStatus(event: FormEvent) {
    event.preventDefault()
    if (!token || !status) return
    setBusy(true); setError(''); setNotice('')
    try {
      await candidaturaService.atualizarStatus(candidatura.id, status, token)
      setNotice('Status atualizado e registrado no histórico.')
      await load(); await onChanged()
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível atualizar o status.') }
    finally { setBusy(false) }
  }
  async function verifyToday() {
    if (!token) return
    setBusy(true); setError('')
    try { await candidaturaService.verificarHoje(candidatura.id, token); setNotice('Verificação registrada para hoje.'); await onChanged() }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível registrar a verificação.') }
    finally { setBusy(false) }
  }
  async function saveInterview(event: FormEvent) {
    event.preventDefault()
    if (!token || !dataHora) return
    setBusy(true); setError('')
    try {
      await candidaturaService.criarEntrevista(candidatura.id, { tipo, tipoDetalhe: tipo === 'OUTRA' ? tipoDetalhe : null, dataHora: new Date(dataHora).toISOString(), plataformaChamada: plataforma || null, plataformaDetalhe: plataforma === 'OUTRA' ? plataformaDetalhe : null, linkChamada: link || null, endereco: endereco || null }, token)
      setInterviewOpen(false); setDataHora(''); setNotice('Entrevista cadastrada. O status foi atualizado automaticamente.'); await load(); await onChanged()
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível cadastrar a entrevista.') }
    finally { setBusy(false) }
  }
  async function addContact(event: FormEvent) {
    event.preventDefault()
    if (!token) return
    setBusy(true); setError('')
    try {
      await candidaturaService.vincularContato(candidatura.id, selectedContact ? { contatoId: selectedContact, observacao } : { nome: nomeContato, cargo, email, telefone, linkedin, observacao }, token)
      setContactOpen(false); setSelectedContact(null); setNomeContato(''); setCargo(''); setEmail(''); setTelefone(''); setLinkedin(''); setObservacao(''); setNotice('Contato vinculado à candidatura.'); await load()
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Não foi possível adicionar o contato.') }
    finally { setBusy(false) }
  }
  async function searchContacts(value: string) {
    setNomeContato(value); setSelectedContact(null)
    if (!token || value.trim().length < 2) { setSuggestions([]); return }
    try { setSuggestions(await candidaturaService.sugerirContatos(candidatura.id, value, token)) } catch { setSuggestions([]) }
  }

  return <Modal isOpen onClose={onClose} title={candidatura.titulo} description={candidatura.empresa}>
    <div className="detail-tabs" role="tablist" aria-label="Detalhes da candidatura">
      <button type="button" role="tab" aria-selected={tab==='status'} className={tab==='status'?'is-active':''} onClick={()=>setTab('status')}>Status e histórico</button>
      <button type="button" role="tab" aria-selected={tab==='entrevistas'} className={tab==='entrevistas'?'is-active':''} onClick={()=>setTab('entrevistas')}>Entrevistas ({interviews.length})</button>
      <button type="button" role="tab" aria-selected={tab==='contatos'} className={tab==='contatos'?'is-active':''} onClick={()=>setTab('contatos')}>Contatos ({contacts.length})</button>
    </div>
    {error && <Feedback variant="error">{error}</Feedback>}
    {notice && <Feedback variant="success">{notice}</Feedback>}
    {tab==='status' && <div className="detail-section">
      <p className="detail-muted">Última atualização: {dateTime(candidatura.dataAtualizacao)}</p>
      <button className="secondary-button" type="button" disabled={busy} onClick={()=>void verifyToday()}>Verifiquei hoje</button>
      <form className="data-form detail-status-form" onSubmit={updateStatus}>
        <div className="form-field"><label htmlFor="detail-status">Status atual</label><select id="detail-status" value={status} onChange={e=>setStatus(e.target.value as CandidaturaStatus | '')}><option value="">Sem status</option>{CANDIDATURA_STATUSES.map(s=><option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></div>
        <button className="primary-button" type="submit" disabled={busy || !status || status===candidatura.status}>Salvar status</button>
      </form>
      <h3>Histórico de alterações</h3>
      {history.length===0 ? <p className="detail-muted">Nenhuma alteração de status registrada.</p> : <ol className="detail-timeline">{history.map(item=><li key={item.id}><strong>{item.statusAnterior ? STATUS_LABELS[item.statusAnterior] : 'Sem status'} → {STATUS_LABELS[item.statusNovo]}</strong><time>{dateTime(item.alteradoEm)}</time></li>)}</ol>}
    </div>}
    {tab==='entrevistas' && <div className="detail-section">
      <div className="detail-heading"><h3>Etapas de entrevista</h3><button className="primary-button" type="button" onClick={()=>setInterviewOpen(v=>!v)}>+ Nova entrevista</button></div>
      {interviews.length===0 && <p className="detail-muted">Nenhuma entrevista cadastrada.</p>}
      {interviews.map(item=><article className="detail-item" key={item.id}><div><strong>{({RH:'Recursos humanos',TECNICA:'Técnica',GESTOR:'Com gestor',GRUPO:'Em grupo',FINAL:'Final',OUTRA:item.tipoDetalhe||'Outra'} as Record<string,string>)[item.tipo]||item.tipo}</strong><p>{dateTime(item.dataHora)}{item.plataformaChamada ? ' · '+item.plataformaChamada : ''}</p>{item.linkChamada&&<a href={item.linkChamada} target="_blank" rel="noreferrer">Abrir chamada</a>}{item.endereco&&<p>{item.endereco}</p>}</div><button className="text-button text-button--danger" type="button" onClick={async()=>{if(token&&window.confirm('Excluir esta entrevista?')){await candidaturaService.excluirEntrevista(candidatura.id,item.id,token);await load()}}}>Excluir</button><div className="detail-reminders"><span>Lembretes:</span>{item.lembretes.map(l=><span className="detail-chip" key={l.id}>{durationOptions.find(o=>o.value===l.minutosAntes)?.label || `${l.minutosAntes} min`}<button type="button" aria-label="Remover lembrete" onClick={async()=>{if(token){await candidaturaService.removerLembrete(candidatura.id,item.id,l.id,token);await load()}}}>×</button></span>)}<select aria-label="Adicionar lembrete" defaultValue="" onChange={async e=>{const n=Number(e.target.value);if(token&&n){await candidaturaService.adicionarLembrete(candidatura.id,item.id,n,token);await load()}e.target.value=''}}><option value="">+ Lembrete</option>{durationOptions.filter(o=>!item.lembretes.some(l=>l.minutosAntes===o.value)).map(o=><option key={o.value} value={o.value}>{o.label} antes</option>)}</select></div></article>)}
      {interviewOpen&&<form className="data-form detail-form" onSubmit={saveInterview}>
        <div className="form-grid"><div className="form-field"><label>Tipo</label><select value={tipo} onChange={e=>setTipo(e.target.value)}><option value="RH">RH</option><option value="TECNICA">Técnica</option><option value="GESTOR">Com gestor</option><option value="GRUPO">Em grupo</option><option value="FINAL">Final</option><option value="OUTRA">Outra</option></select></div><div className="form-field"><label>Data e hora</label><input type="datetime-local" value={dataHora} onChange={e=>setDataHora(e.target.value)} required/></div></div>
        {tipo==='OUTRA'&&<div className="form-field"><label>Descreva o tipo</label><input value={tipoDetalhe} onChange={e=>setTipoDetalhe(e.target.value)} required/></div>}
        <div className="form-grid"><div className="form-field"><label>Plataforma</label><select value={plataforma} onChange={e=>setPlataforma(e.target.value)}><option value="">Não informada</option><option value="TEAMS">Teams</option><option value="MEET">Meet</option><option value="ZOOM">Zoom</option><option value="TELEFONE">Telefone</option><option value="OUTRA">Outra</option></select></div><div className="form-field"><label>Link da chamada</label><input type="url" value={link} onChange={e=>setLink(e.target.value)} placeholder="https://…"/></div></div>
        {plataforma==='OUTRA'&&<div className="form-field"><label>Nome da plataforma</label><input value={plataformaDetalhe} onChange={e=>setPlataformaDetalhe(e.target.value)} required/></div>}
        <div className="form-field"><label>Endereço (se presencial)</label><input value={endereco} onChange={e=>setEndereco(e.target.value)}/></div>
        <div className="detail-actions"><button type="button" className="secondary-button" onClick={()=>setInterviewOpen(false)}>Cancelar</button><button type="submit" className="primary-button" disabled={busy}>Salvar entrevista</button></div>
      </form>}
    </div>}
    {tab==='contatos' && <div className="detail-section">
      <div className="detail-heading"><h3>Pessoas deste processo</h3><button className="primary-button" type="button" onClick={()=>setContactOpen(v=>!v)}>+ Adicionar contato</button></div>
      {contacts.length===0&&<p className="detail-muted">Nenhum contato vinculado.</p>}
      {contacts.map(c=><article className="detail-item" key={c.id}><div><strong>{c.nome}</strong><p>{[c.cargo,c.email,c.telefone].filter(Boolean).join(' · ')}</p>{c.linkedin&&<a href={c.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}{c.observacao&&<p>{c.observacao}</p>}</div><button type="button" className="text-button text-button--danger" onClick={async()=>{if(token&&window.confirm('Remover este contato desta candidatura?')){await candidaturaService.desvincularContato(candidatura.id,c.id,token);await load()}}}>Remover</button></article>)}
      {contactOpen&&<form className="data-form detail-form" onSubmit={addContact}>
        <div className="form-field"><label>Buscar contato já cadastrado ou digitar um nome</label><input value={nomeContato} onChange={e=>void searchContacts(e.target.value)} placeholder="Nome da pessoa"/></div>
        {suggestions.length>0&&<div className="detail-suggestions">{suggestions.map(s=><button type="button" key={s.id} onClick={()=>{setSelectedContact(s.id);setNomeContato(s.nome);setSuggestions([])}}><strong>{s.nome}</strong><span>{s.email||s.cargo||''}</span></button>)}</div>}
        {!selectedContact&&<><div className="form-grid"><div className="form-field"><label>Cargo</label><input value={cargo} onChange={e=>setCargo(e.target.value)}/></div><div className="form-field"><label>E-mail</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="form-field"><label>Telefone</label><input value={telefone} onChange={e=>setTelefone(e.target.value)}/></div><div className="form-field"><label>LinkedIn</label><input type="url" value={linkedin} onChange={e=>setLinkedin(e.target.value)}/></div></div></>}
        <div className="form-field"><label>Observação nesta candidatura</label><textarea rows={3} value={observacao} onChange={e=>setObservacao(e.target.value)} placeholder="Anotações sobre conversas e combinados…"/></div>
        <div className="detail-actions"><button type="button" className="secondary-button" onClick={()=>setContactOpen(false)}>Cancelar</button><button type="submit" className="primary-button" disabled={busy||(!selectedContact&&!nomeContato.trim())}>Vincular contato</button></div>
      </form>}
    </div>}
  </Modal>
}
