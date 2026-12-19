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

  ocultarPlataforma(id: string, token: string) {
    return apiClient.patch<void>(`/plataformas/${id}/ocultar`, undefined, { token })
  },

  restaurarPlataforma(id: string, token: string) {
    return apiClient.patch<void>(`/plataformas/${id}/restaurar`, undefined, { token })
  },

  consultarPainel(token: string) {
    return apiClient.get<Painel>('/painel', { token })
  },
}
