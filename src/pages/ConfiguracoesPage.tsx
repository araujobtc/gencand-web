import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { AppLayout } from '../layouts/AppLayout'
import { useAuth } from '../contexts/AuthContext'
import { ApiError } from '../services/apiClient'
import { configuracaoService, type Configuracao, type DiaSemana, type FrequenciaAlerta, type PeriodoPadrao } from '../services/configuracaoService'
import { Feedback } from '../components/ui/Feedback'

const DIAS: { value: DiaSemana; label: string }[] = [
  { value: 'SEGUNDA', label: 'Segunda-feira' }, { value: 'TERCA', label: 'Terça-feira' },
  { value: 'QUARTA', label: 'Quarta-feira' }, { value: 'QUINTA', label: 'Quinta-feira' },
  { value: 'SEXTA', label: 'Sexta-feira' }, { value: 'SABADO', label: 'Sábado' },
  { value: 'DOMINGO', label: 'Domingo' },
]
const LEMBRETES = [{ value: 15, label: '15 minutos antes' }, { value: 30, label: '30 minutos antes' }, { value: 60, label: '1 hora antes' }, { value: 1440, label: '1 dia antes' }, { value: 2880, label: '2 dias antes' }, { value: 10080, label: '1 semana antes' }]

export function ConfiguracoesPage() {
  const { token, userName, updateUserName } = useAuth()
  const [config, setConfig] = useState<Configuracao | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [nome, setNome] = useState(userName)
  const [isSavingName, setIsSavingName] = useState(false)

  const carregar = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    setError('')
    try {
      setConfig(await configuracaoService.consultar(token))
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar as configurações.')
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => { void carregar() }, [carregar])
  useEffect(() => { setNome(userName) }, [userName])

  function alterar<K extends keyof Configuracao>(campo: K, valor: Configuracao[K]) {
    setConfig((atual) => atual ? { ...atual, [campo]: valor } : atual)
  }

  function alternarLembrete(minutos: number) {
    if (!config) return
    const atual = config.lembretesEntrevistaMinutos
    const proximo = atual.includes(minutos) ? atual.filter((item) => item !== minutos) : [...atual, minutos].sort((a, b) => a - b)
    if (proximo.length === 0) {
      setError('Mantenha pelo menos um lembrete de entrevista selecionado.')
      return
    }
    setError('')
    alterar('lembretesEntrevistaMinutos', proximo)
  }

  async function salvarNome() {
    if (!token || !nome.trim()) return
    setIsSavingName(true)
    setError('')
    setSuccess('')
    try {
      const atualizado = await configuracaoService.atualizarNome(nome.trim(), token)
      updateUserName(atualizado.nome)
      setNome(atualizado.nome)
      setSuccess('Seu nome foi atualizado.')
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível atualizar seu nome.')
    } finally {
      setIsSavingName(false)
    }
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || !config) return
    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      const atualizado = await configuracaoService.atualizar(config, token)
      setConfig(atualizado)
      setSuccess('Suas preferências foram salvas.')
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível salvar as configurações.')
    } finally {
      setIsSaving(false)
    }
  }

  const frequenciaOptions: { value: FrequenciaAlerta; label: string; description: string }[] = [
    { value: 'DIARIA', label: 'Diária', description: 'Receber um resumo todos os dias.' },
    { value: 'SEMANAL', label: 'Semanal', description: 'Receber um resumo uma vez por semana.' },
    { value: 'DESATIVADA', label: 'Desativada', description: 'Não receber esse tipo de resumo.' },
  ]

  return (
    <AppLayout title="Configurações" description="Personalize os períodos, lembretes e notificações do GenCand.">
      {error && <Feedback variant="error" title="Não foi possível concluir a ação">{error}</Feedback>}
      {success && <div className="page-feedback"><Feedback variant="success">{success}</Feedback></div>}
      {isLoading || !config ? <div className="empty-state"><p>{isLoading ? 'Carregando preferências…' : 'As configurações não estão disponíveis.'}</p></div> : (
        <form className="settings-form" onSubmit={salvar}>
          <section className="settings-section">
            <div className="settings-section__heading"><span className="settings-section__icon" aria-hidden="true">♙</span><div><h2>Nome de exibição</h2><p>Escolha como seu nome será exibido na sua conta. Até 10 caracteres.</p></div></div>
            <div className="form-field"><label htmlFor="nome-exibicao">Seu nome</label><input id="nome-exibicao" type="text" value={nome} onChange={(event) => setNome(event.target.value.slice(0, 10))} minLength={2} maxLength={10} required /><small className="field-hint">{nome.length}/10 caracteres</small></div>
            <div><button className="secondary-button" type="button" onClick={() => void salvarNome()} disabled={isSavingName || nome.trim().length < 2 || nome.trim() === userName}>{isSavingName ? 'Salvando…' : 'Salvar nome'}</button></div>
          </section>

          <section className="settings-section">
            <div className="settings-section__heading"><span className="settings-section__icon" aria-hidden="true">▦</span><div><h2>Visão geral</h2><p>Defina o período usado como padrão nos indicadores e relatórios.</p></div></div>
            <div className="form-field"><label htmlFor="periodo-padrao">Período padrão</label><select id="periodo-padrao" value={config.periodoPadrao} onChange={(event) => alterar('periodoPadrao', event.target.value as PeriodoPadrao)}><option value="MES">Mensal</option><option value="SEMESTRE">Semestral</option><option value="ANO">Anual</option></select></div>
          </section>

          <section className="settings-section">
            <div className="settings-section__heading"><span className="settings-section__icon" aria-hidden="true">◷</span><div><h2>Lembretes de entrevistas</h2><p>Escolha com quanta antecedência deseja ser lembrado de uma entrevista.</p></div></div>
            <fieldset className="settings-options"><legend>Antecedência dos lembretes</legend>{LEMBRETES.map((item) => <label className="settings-checkbox" key={item.value}><input type="checkbox" checked={config.lembretesEntrevistaMinutos.includes(item.value)} onChange={() => alternarLembrete(item.value)} /><span>{item.label}</span></label>)}</fieldset>
          </section>

          <section className="settings-section">
            <div className="settings-section__heading"><span className="settings-section__icon" aria-hidden="true">⌛</span><div><h2>Acompanhamento de candidaturas</h2><p>Defina quando uma candidatura sem atualização deve ser considerada parada.</p></div></div>
            <div className="form-field settings-number"><label htmlFor="dias-parada">Dias sem atualização</label><div><input id="dias-parada" type="number" min={1} max={365} value={config.diasParaParada} onChange={(event) => alterar('diasParaParada', Number(event.target.value))} /><span>dias</span></div><small className="field-hint">Escolha um valor entre 1 e 365 dias.</small></div>
          </section>

          <section className="settings-section">
            <div className="settings-section__heading"><span className="settings-section__icon" aria-hidden="true">✉</span><div><h2>Resumo por e-mail</h2><p>Escolha a frequência de recebimento do resumo de atividades.</p></div></div>
            <div className="settings-frequency">{frequenciaOptions.map((item) => <label className={`settings-frequency__option ${config.frequenciaEmail === item.value ? 'is-selected' : ''}`} key={item.value}><input type="radio" name="frequencia-email" value={item.value} checked={config.frequenciaEmail === item.value} onChange={() => alterar('frequenciaEmail', item.value)} /><span><strong>{item.label}</strong><small>{item.description}</small></span></label>)}</div>
          </section>

          <section className="settings-section">
            <div className="settings-section__heading"><span className="settings-section__icon" aria-hidden="true">▣</span><div><h2>Resumo no celular</h2><p>Configure a frequência do resumo destinado ao celular.</p></div></div>
            <div className="settings-frequency">{frequenciaOptions.map((item) => <label className={`settings-frequency__option ${config.frequenciaCelular === item.value ? 'is-selected' : ''}`} key={item.value}><input type="radio" name="frequencia-celular" value={item.value} checked={config.frequenciaCelular === item.value} onChange={() => alterar('frequenciaCelular', item.value)} /><span><strong>{item.label}</strong><small>{item.description}</small></span></label>)}</div>
          </section>

          <section className="settings-section">
            <div className="settings-section__heading"><span className="settings-section__icon" aria-hidden="true">▤</span><div><h2>Dia do resumo semanal</h2><p>Escolha em qual dia deseja receber seu resumo semanal.</p></div></div>
            <div className="form-field"><label htmlFor="dia-resumo">Dia da semana</label><select id="dia-resumo" value={config.diaSemanaResumo} onChange={(event) => alterar('diaSemanaResumo', event.target.value as DiaSemana)}>{DIAS.map((dia) => <option key={dia.value} value={dia.value}>{dia.label}</option>)}</select></div>
          </section>

          <div className="settings-actions"><p>As alterações só serão aplicadas depois de salvar.</p><button className="primary-button" type="submit" disabled={isSaving || config.diasParaParada < 1 || config.diasParaParada > 365 || config.lembretesEntrevistaMinutos.length === 0}>{isSaving ? 'Salvando…' : 'Salvar configurações'}</button></div>
        </form>
      )}
    </AppLayout>
  )
}
