import {
  AUTH_400_BAD_REQUEST_ERROR,
  DEFAULT_ERROR,
  EMAIL_ERROR_MESSAGE,
  INSECURE_PASSWORD_ERROR_MESSAGE,
  MISMATCH_PASSWORD_ERROR_MESSAGE,
  PSEUDO_TOO_SHORT_ERROR,
  REGISTER_400_EXISTING_ERROR,
} from '@/lib/constants/error.constants'
import type { Message } from '@/lib/types/text'
import ValidationService from '@/services/validation/ValidationService'

class ErrorService {
  public static getEmailError(email: string): Message | null {
    return ValidationService.isValidEmail(email) ? null : EMAIL_ERROR_MESSAGE
  }

  public static getPasswordError(password: string, confirmedPassword?: string): Message | null {
    if (!ValidationService.isValidPassword(password)) return INSECURE_PASSWORD_ERROR_MESSAGE
    if (confirmedPassword !== undefined && !ValidationService.isConsistentPassword(password, confirmedPassword))
      return MISMATCH_PASSWORD_ERROR_MESSAGE
    return null
  }

  public static getPseudoError(pseudo: string): Message | null {
    return ValidationService.isValidPseudo(pseudo) ? null : PSEUDO_TOO_SHORT_ERROR
  }

  public static getAuthError(status: number): Message {
    if (status === 409 || status === 400) return REGISTER_400_EXISTING_ERROR
    if (status === 401) return AUTH_400_BAD_REQUEST_ERROR
    return DEFAULT_ERROR
  }
}

export default ErrorService
