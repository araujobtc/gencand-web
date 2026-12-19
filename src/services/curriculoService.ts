import { apiClient } from './apiClient'

export interface Curriculo {
  id: string
  nome: string
  principal: boolean
}

export const curriculoService = {
  listar(token: string) {
    return apiClient.get<Curriculo[]>('/curriculos', { token })
  },
  enviar(nome: string, arquivo: File, token: string) {
    const dados = new FormData()
    dados.append('nome', nome)
    dados.append('arquivo', arquivo)
    return apiClient.post<Curriculo>('/curriculos', dados, { token })
  },
  baixar(id: string, token: string) {
    return apiClient.download(`/curriculos/${id}/download`, { token })
  },
  definirPrincipal(id: string, token: string) {
    return apiClient.put<Curriculo>(`/curriculos/${id}/principal`, undefined, { token })
  },
  excluir(id: string, token: string) {
    return apiClient.delete<void>(`/curriculos/${id}`, { token })
  },
}
