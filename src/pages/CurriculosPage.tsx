import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { AppLayout } from '../layouts/AppLayout'
import { useAuth } from '../contexts/AuthContext'
import { ApiError } from '../services/apiClient'
import { curriculoService, type Curriculo } from '../services/curriculoService'
import { Feedback } from '../components/ui/Feedback'
import { Modal } from '../components/ui/Modal'

const MAX_FILE_SIZE = 5 * 1024 * 1024

export function CurriculosPage() {
  const { token } = useAuth()
  const fileInput = useRef<HTMLInputElement>(null)
  const [curriculos, setCurriculos] = useState<Curriculo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [nome, setNome] = useState('')
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [curriculoParaExcluir, setCurriculoParaExcluir] = useState<Curriculo | null>(null)

  const carregar = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    setError('')
    try {
      setCurriculos(await curriculoService.listar(token))
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível carregar seus currículos.')
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => { void carregar() }, [carregar])

  function selecionarArquivo(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    setError('')
    setArquivo(null)
    if (!selected) return
    if (!selected.name.toLowerCase().endsWith('.pdf') || selected.type !== 'application/pdf') {
      setError('Selecione um arquivo PDF.')
      event.target.value = ''
      return
    }
    if (selected.size > MAX_FILE_SIZE) {
      setError('O arquivo deve ter no máximo 5 MB.')
      event.target.value = ''
      return
    }
    setArquivo(selected)
    if (!nome.trim()) setNome(selected.name.replace(/\.pdf$/i, ''))
  }

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || !arquivo) return
    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      await curriculoService.enviar(nome.trim(), arquivo, token)
      setNome('')
      setArquivo(null)
      if (fileInput.current) fileInput.current.value = ''
      setSuccess('Currículo enviado com sucesso.')
      await carregar()
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível enviar o currículo.')
    } finally {
      setIsSaving(false)
    }
  }

  async function baixar(curriculo: Curriculo) {
    if (!token) return
    setError('')
    try {
      const blob = await curriculoService.baixar(curriculo.id, token)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${curriculo.nome.replace(/[^a-z0-9-_ ]/gi, '').trim() || 'curriculo'}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível baixar o currículo.')
    }
  }

  async function definirPrincipal(curriculo: Curriculo) {
    if (!token) return
    setError('')
    setSuccess('')
    try {
      const atualizado = await curriculoService.definirPrincipal(curriculo.id, token)
      setCurriculos((atual) => atual.map((item) => ({ ...item, principal: item.id === atualizado.id })))
      setSuccess('Currículo principal atualizado.')
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível atualizar o currículo principal.')
    }
  }

  async function excluir() {
    if (!token || !curriculoParaExcluir) return
    setIsSaving(true)
    setError('')
    try {
      await curriculoService.excluir(curriculoParaExcluir.id, token)
      setCurriculos((atual) => atual.filter((item) => item.id !== curriculoParaExcluir.id))
      setSuccess('Currículo excluído.')
      setCurriculoParaExcluir(null)
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Não foi possível excluir o currículo.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <AppLayout title="Currículos" description="Mantenha versões do seu currículo organizadas e prontas para cada oportunidade.">
      {error && <Feedback variant="error" title="Atenção">{error}</Feedback>}
      {success && <div className="page-feedback"><Feedback variant="success">{success}</Feedback></div>}

      <section className="resume-upload">
        <div className="resume-upload__intro">
          <span className="resume-upload__icon" aria-hidden="true">↥</span>
          <div><h2>Adicionar currículo</h2><p>Envie seu currículo em PDF para mantê-lo disponível na sua conta.</p></div>
        </div>
        <form className="resume-upload__form" onSubmit={enviar}>
          <div className="form-field">
            <label htmlFor="resume-name">Nome para identificar</label>
            <input id="resume-name" value={nome} onChange={(event) => setNome(event.target.value)} maxLength={180} placeholder="Ex.: Currículo Desenvolvedora Web" required />
          </div>
          <div className="form-field">
            <label htmlFor="resume-file">Arquivo PDF</label>
            <div className="resume-file-picker">
              <input ref={fileInput} className="resume-file-picker__input" id="resume-file" type="file" accept="application/pdf,.pdf" onChange={selecionarArquivo} required />
              <label className="resume-file-picker__button" htmlFor="resume-file">
                <span className="resume-file-picker__button-title"><span aria-hidden="true">↑</span>Procurar arquivo</span>
                <small className="resume-file-picker__hint">Somente PDF · até 5 MB</small>
              </label>
              <span className="resume-file-picker__name" aria-live="polite">{arquivo?.name ?? 'Nenhum arquivo selecionado'}</span>
            </div>
          </div>
          <button className="primary-button" type="submit" disabled={isSaving || !arquivo || !nome.trim()}>{isSaving ? 'Enviando…' : 'Enviar currículo'}</button>
        </form>
      </section>

      <section className="resume-section">
        <div className="section-heading"><div><h2>Meus currículos</h2><p>{curriculos.length} {curriculos.length === 1 ? 'arquivo cadastrado' : 'arquivos cadastrados'}</p></div></div>
        {isLoading ? <div className="empty-state"><p>Carregando currículos…</p></div> : curriculos.length === 0 ? (
          <div className="empty-state"><span className="empty-state__icon" aria-hidden="true">▤</span><h2>Nenhum currículo por aqui</h2><p>Envie seu primeiro PDF para começar a organizar suas versões.</p></div>
        ) : (
          <div className="resume-list">
            {curriculos.map((curriculo) => (
              <article className="resume-card" key={curriculo.id}>
                <div className="resume-card__file-icon" aria-hidden="true">PDF</div>
                <div className="resume-card__main"><div className="resume-card__title"><h3>{curriculo.nome}</h3>{curriculo.principal && <span className="status-badge status-badge--success">Principal</span>}</div><p>Documento PDF</p></div>
                <div className="resume-card__actions">
                  {!curriculo.principal && <button className="text-button" type="button" onClick={() => void definirPrincipal(curriculo)}>Definir como principal</button>}
                  <button className="text-button" type="button" onClick={() => void baixar(curriculo)}>Baixar</button>
                  <button className="text-button text-button--danger" type="button" onClick={() => setCurriculoParaExcluir(curriculo)}>Excluir</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal isOpen={Boolean(curriculoParaExcluir)} onClose={() => setCurriculoParaExcluir(null)} title="Excluir currículo?" description={`O arquivo “${curriculoParaExcluir?.nome ?? ''}” será removido permanentemente.`} footer={<><button className="secondary-button" type="button" onClick={() => setCurriculoParaExcluir(null)} disabled={isSaving}>Cancelar</button><button className="primary-button" type="button" onClick={() => void excluir()} disabled={isSaving}>{isSaving ? 'Excluindo…' : 'Excluir currículo'}</button></>}>
        <p>Essa ação não pode ser desfeita.</p>
      </Modal>
    </AppLayout>
  )
}
