import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import { clearApiCache } from '../services/apiClient'
import type { LoginRequest } from '../types/auth'

interface StoredSession { token: string; expiresAt: number; name: string; email: string }
interface AuthContextValue {
  token: string | null; userName: string; userEmail: string; isAuthenticated: boolean; isLoading: boolean
  updateUserName: (name: string) => void
  login: (credentials: LoginRequest) => Promise<void>; logout: () => void
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined)
const SESSION_STORAGE_KEY = 'gencand.session'
interface AuthProviderProps { children: ReactNode }

function parseSession(raw: string | null): StoredSession | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<StoredSession>
    if (typeof value.token !== 'string' || !value.token || typeof value.expiresAt !== 'number' || value.expiresAt <= Date.now()) return null
    return { token: value.token, expiresAt: value.expiresAt, name: typeof value.name === 'string' ? value.name : '', email: typeof value.email === 'string' ? value.email : '' }
  } catch { return null }
}
function readStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    const session = parseSession(raw)
    if (raw && !session) localStorage.removeItem(SESSION_STORAGE_KEY)
    return session
  } catch { return null }
}
function saveSession(session: StoredSession) {
  try { localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session)) } catch { /* sessão permanece em memória */ }
}
function clearStoredSession() {
  try { localStorage.removeItem(SESSION_STORAGE_KEY) } catch { /* sessão em memória também será limpa */ }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [storedSession, setStoredSession] = useState<StoredSession | null>(readStoredSession)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    function synchronizeSession(event: StorageEvent) {
      if (event.key !== SESSION_STORAGE_KEY && event.key !== null) return
      clearApiCache()
      setStoredSession(parseSession(event.key === null ? null : event.newValue))
    }
    window.addEventListener('storage', synchronizeSession)
    return () => window.removeEventListener('storage', synchronizeSession)
  }, [])

  const login = useCallback(async (credentials: LoginRequest) => {
    setIsLoading(true)
    try {
      const response = await authService.login(credentials)
      const session = { token: response.accessToken, expiresAt: Date.now() + response.expiresIn * 1000, name: response.nome?.trim() || '', email: credentials.email.trim() }
      clearApiCache()
      saveSession(session)
      setStoredSession(session)
    } finally { setIsLoading(false) }
  }, [])
  const logout = useCallback(() => { clearApiCache(); clearStoredSession(); setStoredSession(null) }, [])
  const updateUserName = useCallback((name: string) => {
    setStoredSession((current) => {
      if (!current) return current
      const updated = { ...current, name }
      saveSession(updated)
      return updated
    })
  }, [])
  const value = useMemo<AuthContextValue>(() => ({
    token: storedSession?.token ?? null,
    userName: storedSession?.name || storedSession?.email || 'Usuário',
    userEmail: storedSession?.email ?? '',
    isAuthenticated: Boolean(storedSession?.token), isLoading, login, logout, updateUserName,
  }), [storedSession, isLoading, login, logout, updateUserName])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.')
  return context
}