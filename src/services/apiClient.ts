const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()
const isAbsoluteApiUrl = (value: string) => /^https?:\/\//i.test(value)
const API_BASE_URL = import.meta.env.DEV
  ? (configuredApiBaseUrl || '/api').replace(/\/+$/, '')
  : configuredApiBaseUrl && isAbsoluteApiUrl(configuredApiBaseUrl)
    ? configuredApiBaseUrl.replace(/\/+$/, '')
    : ''

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  token?: string
}

interface ApiErrorPayload {
  message?: string
  mensagem?: string
  error?: string
  erro?: string
  code?: string
  details?: unknown
  campos?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly details?: unknown

  constructor(
    message: string,
    status: number,
    options: { code?: string; details?: unknown } = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = options.code
    this.details = options.details
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T

  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return (await response.json()) as T
  }
  return (await response.text()) as T
}

function getErrorMessage(
  payload: unknown,
  fallback: string,
): { message: string; code?: string; details?: unknown } {
  if (typeof payload === 'string' && payload.trim()) {
    if (!/^\s*<!doctype html|^\s*<html/i.test(payload)) {
      return { message: payload }
    }
    return { message: fallback }
  }

  if (payload && typeof payload === 'object') {
    const errorPayload = payload as ApiErrorPayload
    const message =
      errorPayload.mensagem ||
      errorPayload.message ||
      errorPayload.erro ||
      errorPayload.error ||
      fallback
    const fieldMessages = errorPayload.campos
      ? Object.entries(errorPayload.campos)
          .map(([field, description]) => `${field}: ${description}`)
          .join(' ')
      : ''

    return {
      message: fieldMessages ? `${message} ${fieldMessages}` : message,
      code: errorPayload.code,
      details: errorPayload.campos ?? errorPayload.details,
    }
  }

  return { message: fallback }
}

async function request<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(
      'A URL pública da API não está configurada. No Cloudflare Pages, defina VITE_API_BASE_URL com o endereço completo do backend, incluindo /api.',
      0,
    )
  }

  const { body, token, headers: customHeaders, ...requestOptions } = options
  const headers = new Headers(customHeaders)

  if (body !== undefined && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      ...requestOptions,
      headers,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      0,
    )
  }

  const payload = await readResponse<unknown>(response)
  if (!response.ok) {
    const fallback =
      response.status === 405
        ? 'O método HTTP utilizado não é permitido neste endpoint. Verifique a URL da API configurada.'
        : response.status === 404
          ? 'O endpoint da API não foi encontrado. Verifique a URL configurada.'
          : 'Ocorreu um erro ao processar sua solicitação.'
    const error = getErrorMessage(payload, fallback)
    throw new ApiError(error.message, response.status, {
      code: error.code,
      details: error.details,
    })
  }

  return payload as T
}

export const apiClient = {
  get<T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) {
    return request<T>(path, { ...options, method: 'GET' })
  },
  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) {
    return request<T>(path, { ...options, method: 'POST', body })
  },
  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) {
    return request<T>(path, { ...options, method: 'PUT', body })
  },
  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) {
    return request<T>(path, { ...options, method: 'PATCH', body })
  },
  delete<T>(
    path: string,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ) {
    return request<T>(path, { ...options, method: 'DELETE' })
  },
}
