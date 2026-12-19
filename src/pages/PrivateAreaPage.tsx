import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppLayout } from '../layouts/AppLayout'
import { useAuth } from '../contexts/AuthContext'
import { ApiError } from '../services/apiClient'
import { candidaturaService } from '../services/candidaturaService'
import { configuracaoService } from '../services/configuracaoService'
import type { CandidaturaStatus, Painel } from '../types/candidatura'
import { STATUS_LABELS } from '../types/candidatura'
import { Feedback } from '../components/ui/Feedback'

const STATUS: CandidaturaStatus[] = ['BANCO_DE_TALENTOS','CANDIDATADA','ATIVIDADE_PENDENTE','ATIVIDADE_REALIZADA','ENTREVISTADA','AGUARDANDO_RESULTADO','PASSEI','NAO_PASSEI','VAGA_ENCERRADA','SUMIU','DESISTI']
const currentYear = new Date().getFullYear()
export function PrivateAreaPage() {
  const { token } = useAuth()
  const [period, setPeriod] = useState<'month'|'semester'|'year'>('month')
  const [year, setYear] = useState(String(currentYear))
  const [number, setNumber] = useState(String(new Date().getMonth()+1))
  const [panel, setPanel] = useState<Painel>({totalCandidaturas:0,entrevistasRealizadas:0,emAndamento:0,candidaturasPorStatus:{}})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(()=>{ if(!token)return; let active=true; configuracaoService.consultar(token).then(c=>{if(!active)return;setPeriod(c.periodoPadrao==='ANO'?'year':c.periodoPadrao==='SEMESTRE'?'semester':'month');setNumber(c.periodoPadrao==='SEMESTRE'?(new Date().getMonth()<6?'1':'2'):String(new Date().getMonth()+1))}).catch(()=>{});return()=>{active=false}},[token])
  useEffect(()=>{
    if(!token)return
    const authToken = token
    let active=true
    async function load(){
      setLoading(true);setError('')
      try{
        const filters = period==='month'?{ano:Number(year),mes:Number(number)}:period==='semester'?{ano:Number(year),semestre:Number(number)}:{ano:Number(year)}
        const first=await candidaturaService.listar({...filters,page:0,size:100},authToken)
        const all=[...first.content]
        for(let p=1;p<first.totalPages;p++){const next=await candidaturaService.listar({...filters,page:p,size:100},authToken);all.push(...next.content)}
        const counts:Partial<Record<CandidaturaStatus,number>>={}
        STATUS.forEach(s=>counts[s]=0)
        all.forEach(c=>{if(c.status)counts[c.status]=(counts[c.status]||0)+1})
        const activeCount=all.filter(c=>['BANCO_DE_TALENTOS','CANDIDATADA','ATIVIDADE_PENDENTE','ATIVIDADE_REALIZADA','ENTREVISTADA','AGUARDANDO_RESULTADO'].includes(c.status||'')).length
        if(active)setPanel({totalCandidaturas:first.totalElements,entrevistasRealizadas:counts.ENTREVISTADA||0,emAndamento:activeCount,candidaturasPorStatus:counts})
      }catch(cause){if(active)setError(cause instanceof ApiError?cause.message:'Não foi possível carregar os indicadores.')}
      finally{if(active)setLoading(false)}
    }
    void load();return()=>{active=false}
  },[token,period,year,number])
  const periodLabel=period==='month'?'Mês':period==='semester'?'Semestre':'Ano'
  return <AppLayout title="Visão geral" description="Acompanhe o andamento da sua busca por oportunidades.">
    <section className="dashboard-period" aria-label="Filtro de período">
      <div className="filter-field"><label htmlFor="dashboard-period">Período</label><select id="dashboard-period" value={period} onChange={e=>{setPeriod(e.target.value as typeof period);setNumber(e.target.value==='semester'?(new Date().getMonth()<6?'1':'2'):String(new Date().getMonth()+1))}}><option value="month">Mensal</option><option value="semester">Semestral</option><option value="year">Anual</option></select></div>
      <div className="filter-field"><label htmlFor="dashboard-year">Ano</label><select id="dashboard-year" value={year} onChange={e=>setYear(e.target.value)}>{Array.from({length:8},(_,i)=>String(currentYear-i)).map(y=><option key={y}>{y}</option>)}</select></div>
      {period!=='year'&&<div className="filter-field"><label htmlFor="dashboard-number">{periodLabel}</label><select id="dashboard-number" value={number} onChange={e=>setNumber(e.target.value)}>{period==='month'?Array.from({length:12},(_,i)=>i+1).map(n=><option key={n} value={n}>{new Intl.DateTimeFormat('pt-BR',{month:'long'}).format(new Date(2026,n-1,1))}</option>):<><option value="1">1º semestre</option><option value="2">2º semestre</option></>}</select></div>}
    </section>
    {error&&<Feedback variant="error" title="Não foi possível carregar os indicadores">{error}</Feedback>}
    <section className="dashboard-stats" aria-label="Resumo das candidaturas">
      <article className="stat-card stat-card--primary"><span className="stat-card__label">Total de candidaturas</span><strong>{loading?'—':panel.totalCandidaturas}</strong><span className="stat-card__hint">No período selecionado</span></article>
      <article className="stat-card"><span className="stat-card__label">Em andamento</span><strong>{loading?'—':panel.emAndamento}</strong><span className="stat-card__hint">Processos ainda ativos</span></article>
      <article className="stat-card"><span className="stat-card__label">Entrevistadas</span><strong>{loading?'—':panel.entrevistasRealizadas}</strong><span className="stat-card__hint">Candidaturas que chegaram à entrevista</span></article>
    </section>
    <section className="dashboard-section"><div className="section-heading"><div><h2>Candidaturas por status</h2><p>Distribuição das oportunidades no período selecionado.</p></div><Link className="text-link" to="/candidaturas">Ver todas →</Link></div>
      <div className="status-overview">{STATUS.map(s=><div className="status-overview__row" key={s}><span>{STATUS_LABELS[s]}</span><strong>{loading?'—':panel.candidaturasPorStatus?.[s]??0}</strong></div>)}</div>
    </section>
    <section className="dashboard-callout"><div><span className="dashboard-callout__icon" aria-hidden="true">＋</span><div><h2>Organize sua próxima oportunidade</h2><p>Mantenha links, plataformas e atualizações de cada processo em um só lugar.</p></div></div><Link className="primary-link-button" to="/candidaturas">Acessar candidaturas</Link></section>
  </AppLayout>
}
