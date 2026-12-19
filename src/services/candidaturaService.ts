import { apiClient } from './apiClient'
import type { Candidatura, Pagina, Painel, Plataforma, CandidaturaStatus } from '../types/candidatura'

export interface FiltrosCandidatura {
  status?: CandidaturaStatus
  plataformaId?: string
  ano?: number
  mes?: number
  semestre?: number
  page?: number
  size?: number
}

export interface CandidaturaRequest {
  titulo: string
  empresa: string
  link: string | null
  plataformaId: string | null
  dataCandidatura: string
  observacao: string | null
}

export interface AtualizarStatusRequest { status: CandidaturaStatus }
export interface HistoricoStatus { id: string; statusAnterior: CandidaturaStatus | null; statusNovo: CandidaturaStatus; alteradoEm: string }
export interface Entrevista { id: string; tipo: string; tipoDetalhe: string | null; dataHora: string; plataformaChamada: string | null; plataformaDetalhe: string | null; linkChamada: string | null; endereco: string | null; lembretes: LembreteEntrevista[] }
export interface LembreteEntrevista { id: string; minutosAntes: number; enviado: boolean }
export interface EntrevistaRequest { tipo: string; tipoDetalhe: string | null; dataHora: string; plataformaChamada: string | null; plataformaDetalhe: string | null; linkChamada: string | null; endereco: string | null }
export interface Contato { id: string; nome: string; cargo: string | null; email: string | null; telefone: string | null; linkedin: string | null; observacao: string | null }
export interface ContatoRequest { contatoId?: string | null; nome?: string | null; cargo?: string | null; email?: string | null; telefone?: string | null; linkedin?: string | null; observacao?: string | null }

export interface PlataformaRequest {
  nome: string
  dominio: string | null
  link: string | null
  observacao: string | null
}

export const candidaturaService = {
  listar(filtros: FiltrosCandidatura, token: string) {
    const params = new URLSearchParams()
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.set(key, String(value))
    })
    const query = params.size ? `?${params.toString()}` : ''
    return apiClient.get<Pagina<Candidatura>>(`/candidaturas${query}`, { token })
  },

  criar(dados: CandidaturaRequest, token: string) {
    return apiClient.post<Candidatura>('/candidaturas', dados, { token })
  },

  atualizar(id: string, dados: CandidaturaRequest, token: string) {
    return apiClient.put<Candidatura>(`/candidaturas/${id}`, dados, { token })
  },

  listarPlataformas(token: string, incluirOcultas = false) {
    const query = incluirOcultas ? '?incluirOcultas=true' : ''
    return apiClient.get<Plataforma[]>(`/plataformas${query}`, { token })
  },

  criarPlataforma(dados: PlataformaRequest, token: string) {
    return apiClient.post<Plataforma>('/plataformas', dados, { token })
  },

  atualizarPlataforma(id: string, dados: PlataformaRequest, token: string) {
    return apiClient.put<Plataforma>(`/plataformas/${id}`, dados, { token })
  },

  excluirPlataforma(id: string, estrategia: 'MANTER_CANDIDATURAS' | 'OCULTAR_CANDIDATURAS' | 'EXCLUIR_CANDIDATURAS', token: string) {
    return apiClient.delete<void>(`/plataformas/${id}?estrategia=${estrategia}`, { token })
  },
  ocultarPlataforma(id: string, token: string) {
    return apiClient.patch<void>(`/plataformas/${id}/ocultar`, undefined, { token })
  },

  restaurarPlataforma(id: string, token: string) {
    return apiClient.patch<void>(`/plataformas/${id}/restaurar`, undefined, { token })
  },

  excluir(id: string, token: string) {
    return apiClient.delete<void>(`/candidaturas/${id}`, { token })
  },
  ocultar(id: string, token: string) {
    return apiClient.patch<void>(`/candidaturas/${id}/ocultar`, undefined, { token })
  },
  restaurar(id: string, token: string) {
    return apiClient.patch<void>(`/candidaturas/${id}/restaurar`, undefined, { token })
  },
  verificarHoje(id: string, token: string) {
    return apiClient.patch<Candidatura>(`/candidaturas/${id}/verifiquei-hoje`, undefined, { token })
  },
  atualizarStatus(id: string, status: CandidaturaStatus, token: string) {
    return apiClient.patch<Candidatura>(`/candidaturas/${id}/status`, { status }, { token })
  },
  historico(id: string, token: string) {
    return apiClient.get<HistoricoStatus[]>(`/candidaturas/${id}/historico-status`, { token })
  },
  listarEntrevistas(id: string, token: string) {
    return apiClient.get<Entrevista[]>(`/candidaturas/${id}/entrevistas`, { token })
  },
  criarEntrevista(id: string, dados: EntrevistaRequest, token: string) {
    return apiClient.post<Entrevista>(`/candidaturas/${id}/entrevistas`, dados, { token })
  },
  atualizarEntrevista(id: string, entrevistaId: string, dados: EntrevistaRequest, token: string) {
    return apiClient.put<Entrevista>(`/candidaturas/${id}/entrevistas/${entrevistaId}`, dados, { token })
  },
  excluirEntrevista(id: string, entrevistaId: string, token: string) {
    return apiClient.delete<void>(`/candidaturas/${id}/entrevistas/${entrevistaId}`, { token })
  },
  adicionarLembrete(id: string, entrevistaId: string, minutosAntes: number, token: string) {
    return apiClient.post<LembreteEntrevista>(`/candidaturas/${id}/entrevistas/${entrevistaId}/lembretes`, { minutosAntes }, { token })
  },
  removerLembrete(id: string, entrevistaId: string, lembreteId: string, token: string) {
    return apiClient.delete<void>(`/candidaturas/${id}/entrevistas/${entrevistaId}/lembretes/${lembreteId}`, { token })
  },
  listarContatos(id: string, token: string) {
    return apiClient.get<Contato[]>(`/candidaturas/${id}/contatos`, { token })
  },
  sugerirContatos(id: string, termo: string, token: string) {
    return apiClient.get<Contato[]>(`/candidaturas/${id}/contatos/sugestoes?q=${encodeURIComponent(termo)}`, { token })
  },
  vincularContato(id: string, dados: ContatoRequest, token: string) {
    return apiClient.post<Contato>(`/candidaturas/${id}/contatos`, dados, { token })
  },
  atualizarContato(id: string, contatoId: string, dados: ContatoRequest, token: string) {
    return apiClient.put<Contato>(`/candidaturas/${id}/contatos/${contatoId}`, dados, { token })
  },
  desvincularContato(id: string, contatoId: string, token: string) {
    return apiClient.delete<void>(`/candidaturas/${id}/contatos/${contatoId}`, { token })
  },
  consultarPainel(token: string) {
    return apiClient.get<Painel>('/painel', { token })
  },
}
