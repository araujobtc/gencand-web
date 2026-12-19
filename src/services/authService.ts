import { apiClient } from './apiClient'
import type {
  AuthMessageResponse,
  AuthResponse,
  ConfirmEmailRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResendConfirmationRequest,
  ResetPasswordRequest,
} from '../types/auth'

const AUTH_ENDPOINT = '/auth'

export const authService = {
  login(data: LoginRequest) {
    return apiClient.post<AuthResponse>(`${AUTH_ENDPOINT}/login`, {
      email: data.email,
      senha: data.password,
    })
  },

  register(data: RegisterRequest) {
    return apiClient.post<AuthMessageResponse>(
      `${AUTH_ENDPOINT}/register`,
      data,
    )
  },

  confirmEmail(data: ConfirmEmailRequest) {
    return apiClient.post<AuthMessageResponse>(
      `${AUTH_ENDPOINT}/confirm-email`,
      data,
    )
  },

  resendConfirmation(data: ResendConfirmationRequest) {
    return apiClient.post<AuthMessageResponse>(
      `${AUTH_ENDPOINT}/resend-confirmation`,
      data,
    )
  },

  requestPasswordReset(data: ForgotPasswordRequest) {
    return apiClient.post<AuthMessageResponse>(
      `${AUTH_ENDPOINT}/forgot-password`,
      data,
    )
  },

  resetPassword(data: ResetPasswordRequest) {
    return apiClient.post<AuthMessageResponse>(
      `${AUTH_ENDPOINT}/reset-password`,
      data,
    )
  },
}
