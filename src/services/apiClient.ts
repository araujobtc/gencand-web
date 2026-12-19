const configuredApiBaseUrl = import.meta.env.GENCAND_API_URL?.trim()
const isAbsoluteApiUrl = (value: string) => /^https?:\/\//i.test(value)
const API_BASE_URL = import.meta.env.DEV
  ? (configuredApiBaseUrl || '/api').replace(/\/+$/, '')
  : configuredApiBaseUrl && isAbsoluteApiUrl(configuredApiBaseUrl) ? configuredApiBaseUrl.replace(/\/+$/, '') : ''

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> { body?: unknown; token?: string }
interface ApiErrorPayload { message?: string; mensagem?: string; error?: string; erro?: string; code?: string; details?: unknown; campos?: Record<string, string> }
interface CachedResponse { expiresAt: number; data: unknown }
const GET_CACHE_TTL_MS = 120_000
const responseCache = new Map<string, CachedResponse>()
export function clearApiCache() { responseCache.clear() }
function cloneData<T>(data: T): T {
  if (typeof structuredClone === 'function') return structuredClone(data)
  return data === undefined ? data : JSON.parse(JSON.stringify(data)) as T
}
export class ApiError extends Error {
  readonly status: number; readonly code?: string; readonly details?: unknown
  constructor(message: string, status: number, options: { code?: string; details?: unknown } = {}) {
    super(message); this.name = 'ApiError'; this.status = status; this.code = options.code; this.details = options.details
  }
}
async function readResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) return await response.json() as T
  return await response.text() as T
}
function getErrorMessage(payload: unknown, fallback: string): { message: string; code?: string; details?: unknown } {
  if (typeof payload === 'string' && payload.trim()) {
    if (!/^\s*<!doctype html|^\s*<html/i.test(payload)) return { message: payload }
    return { message: fallback }
  }
  if (payload && typeof payload === 'object') {
    const value = payload as ApiErrorPayload
    const message = value.mensagem || value.message || value.erro || value.error || fallback
    const fieldMessages = value.campos ? Object.entries(value.campos).map(([field, description]) => `${field}: ${description}`).join(' ') : ''
    return { message: fieldMessages ? `${message} ${fieldMessages}` : message, code: value.code, details: value.campos ?? value.details }
  }
  return { message: fallback }
}
async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  if (!API_BASE_URL) throw new ApiError('A URL pública da API não está configurada. No Cloudflare Pages, defina GENCAND_API_URL com o endereço completo do backend, incluindo /api.', 0)
  const { body, token, headers: customHeaders, ...requestOptions } = options
  const method = (requestOptions.method ?? 'GET').toUpperCase()
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  const cacheKey = `${url}::${token ?? 'public'}`
  if (method === 'GET') {
    const cached = responseCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now()) return cloneData(cached.data as T)
    if (cached) responseCache.delete(cacheKey)
  }
  const headers = new Headers(customHeaders)
  if (body !== undefined && !(body instanceof FormData)) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  let response: Response
  try {
    response = await fetch(url, { ...requestOptions, headers, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) })
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.', 0)
  }
  const payload = await readResponse<unknown>(response)
  if (!response.ok) {
    const fallback = response.status === 405
      ? 'O método HTTP utilizado não é permitido neste endpoint. Verifique a URL da API configurada.'
      : response.status === 404 ? 'O endpoint da API não foi encontrado. Verifique a URL configurada.' : 'Ocorreu um erro ao processar sua solicitação.'
    const error = getErrorMessage(payload, fallback)
    throw new ApiError(error.message, response.status, { code: error.code, details: error.details })
  }
  if (method === 'GET') {
    // Cache apenas em memória da aplicação. O no-store do backend continua
    // impedindo cache HTTP do navegador/proxies, mas não bloqueia este cache efêmero.
    responseCache.set(cacheKey, { data: cloneData(payload), expiresAt: Date.now() + GET_CACHE_TTL_MS })
  } else {
    clearApiCache()
  }
  return payload as T
}
async function downloadFile(path: string, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}): Promise<Blob> {
  if (!API_BASE_URL) throw new ApiError('A URL pública da API não está configurada.', 0)
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  const { token, headers: customHeaders, ...requestOptions } = options
  const headers = new Headers(customHeaders)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  let response: Response
  try { response = await fetch(url, { ...requestOptions, method: 'GET', headers }) }
  catch { throw new ApiError('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.', 0) }
  if (!response.ok) {
    const payload = await readResponse<unknown>(response)
    const error = getErrorMessage(payload, 'Não foi possível baixar o arquivo.')
    throw new ApiError(error.message, response.status, { code: error.code, details: error.details })
  }
  return response.blob()
}
export const apiClient = {
  download(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) { return downloadFile(path, options) },
  get<T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) { return request<T>(path, { ...options, method: 'GET' }) },
  post<T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) { return request<T>(path, { ...options, method: 'POST', body }) },
  put<T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) { return request<T>(path, { ...options, method: 'PUT', body }) },
  patch<T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) { return request<T>(path, { ...options, method: 'PATCH', body }) },
  delete<T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) { return request<T>(path, { ...options, method: 'DELETE' }) },
}