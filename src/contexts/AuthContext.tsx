import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authService } from '../services/authService'
import type { LoginRequest } from '../types/auth'

interface StoredSession {
  token: string
  expiresAt: number
  name: string
  email: string
}

interface AuthContextValue {
  token: string | null
  userName: string
  userEmail: string
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)
const SESSION_STORAGE_KEY = 'gencand.session'

interface AuthProviderProps {
  children: ReactNode
}

function readStoredSession(): StoredSession | null {
  try {
    const rawSession = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!rawSession) return null

    const session = JSON.parse(rawSession) as StoredSession
    if (
      typeof session.token !== 'string' ||
      !session.token ||
      typeof session.expiresAt !== 'number' ||
      session.expiresAt <= Date.now()
    ) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
      return null
    }
    return {
      ...session,
      name: typeof session.name === 'string' ? session.name : '',
      email: typeof session.email === 'string' ? session.email : '',
    }
  } catch {
    return null
  }
}

function saveSession(session: StoredSession) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Keep the in-memory session available if browser storage is disabled.
  }
}

function clearStoredSession() {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // Ignore storage restrictions; the in-memory session is still cleared.
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [storedSession, setStoredSession] = useState<StoredSession | null>(
    readStoredSession,
  )
  const [isLoading, setIsLoading] = useState(false)

  const login = useCallback(async (credentials: LoginRequest) => {
    setIsLoading(true)
    try {
      const response = await authService.login(credentials)
      const session: StoredSession = {
        token: response.accessToken,
        expiresAt: Date.now() + response.expiresIn * 1000,
        name: response.nome?.trim() || '',
        email: credentials.email.trim(),
      }
      saveSession(session)
      setStoredSession(session)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    clearStoredSession()
    setStoredSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      token: storedSession?.token ?? null,
      userName: storedSession?.name || storedSession?.email || 'Usuário',
      userEmail: storedSession?.email ?? '',
      isAuthenticated: Boolean(storedSession?.token),
      isLoading,
      login,
      logout,
    }),
    [storedSession, isLoading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.')
  }
  return context
}
