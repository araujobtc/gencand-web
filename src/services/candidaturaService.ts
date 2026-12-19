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

export const candidaturaService = {
  listar(filtros: FiltrosCandidatura, token: string) {
    const params = new URLSearchParams()
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.set(key, String(value))
    })
    const query = params.size ? `?${params.toString()}` : ''
    return apiClient.get<Pagina<Candidatura>>(`/candidaturas${query}`, { token })
  },

  listarPlataformas(token: string) {
    return apiClient.get<Plataforma[]>('/plataformas', { token })
  },

  consultarPainel(token: string) {
    return apiClient.get<Painel>('/painel', { token })
  },
}
