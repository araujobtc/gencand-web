export const CANDIDATURA_STATUSES = [
  'BANCO_DE_TALENTOS',
  'CANDIDATADA',
  'ATIVIDADE_PENDENTE',
  'ATIVIDADE_REALIZADA',
  'ENTREVISTADA',
  'AGUARDANDO_RESULTADO',
  'PASSEI',
  'NAO_PASSEI',
  'VAGA_ENCERRADA',
  'SUMIU',
  'DESISTI',
] as const

export type CandidaturaStatus = (typeof CANDIDATURA_STATUSES)[number]

export interface Candidatura {
  id: string
  titulo: string
  empresa: string
  link: string | null
  plataformaId: string | null
  plataformaNome: string | null
  dataCandidatura: string
  dataAtualizacao: string
  status: CandidaturaStatus | null
  observacao: string | null
  oculta: boolean
}

export interface Plataforma {
  id: string
  nome: string
  dominio: string
  link: string
  observacao: string | null
  oculta: boolean
}

export interface Pagina<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface Painel {
  totalCandidaturas: number
  entrevistasRealizadas: number
  emAndamento: number
  candidaturasPorStatus: Partial<Record<CandidaturaStatus, number>>
}

export const STATUS_LABELS: Record<CandidaturaStatus, string> = {
  BANCO_DE_TALENTOS: 'Banco de talentos',
  CANDIDATADA: 'Candidatada',
  ATIVIDADE_PENDENTE: 'Atividade pendente',
  ATIVIDADE_REALIZADA: 'Atividade realizada',
  ENTREVISTADA: 'Entrevistada',
  AGUARDANDO_RESULTADO: 'Aguardando resultado',
  PASSEI: 'Passei',
  NAO_PASSEI: 'Não passei',
  VAGA_ENCERRADA: 'Vaga encerrada',
  SUMIU: 'Link indisponível',
  DESISTI: 'Desisti',
}
