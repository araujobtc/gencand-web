import { apiClient } from './apiClient'

export type PeriodoPadrao = 'MES' | 'SEMESTRE' | 'ANO'
export type FrequenciaAlerta = 'DIARIA' | 'SEMANAL' | 'DESATIVADA'
export type DiaSemana = 'SEGUNDA' | 'TERCA' | 'QUARTA' | 'QUINTA' | 'SEXTA' | 'SABADO' | 'DOMINGO'

export interface Configuracao {
  periodoPadrao: PeriodoPadrao
  lembretesEntrevistaMinutos: number[]
  diasParaParada: number
  frequenciaEmail: FrequenciaAlerta
  frequenciaCelular: FrequenciaAlerta
  diaSemanaResumo: DiaSemana
}

export const configuracaoService = {
  atualizarNome(nome: string, token: string) {
    return apiClient.put<{ nome: string }>('/configuracoes/nome', { nome }, { token })
  },
  consultar(token: string) {
    return apiClient.get<Configuracao>('/configuracoes', { token })
  },
  atualizar(dados: Configuracao, token: string) {
    return apiClient.put<Configuracao>('/configuracoes', dados, { token })
  },
}
