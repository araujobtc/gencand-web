export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  nome: string
  email: string
  senha: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  nome?: string | null
}

export interface ConfirmEmailRequest {
  token: string
}

export interface ResendConfirmationRequest {
  email: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  novaSenha: string
}

export interface AuthMessageResponse {
  mensagem: string
}
