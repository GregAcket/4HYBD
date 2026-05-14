const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const PASSWORD_REGEX = {
  minLength: (v: string) => v.length >= 12,
  lowercase: (v: string) => /[a-z]/.test(v),
  uppercase: (v: string) => /[A-Z]/.test(v),
  number: (v: string) => /[0-9]/.test(v),
  special: (v: string) => /[-._!"'#%&,:;<>=@{}~$()/*+/?[\]^|]/.test(v),
}

class ValidationService {
  public static isValidEmail(email: string): boolean {
    return EMAIL_REGEX.test(email)
  }

  public static isValidPassword(password: string): boolean {
    return (
      PASSWORD_REGEX.minLength(password) &&
      PASSWORD_REGEX.lowercase(password) &&
      PASSWORD_REGEX.uppercase(password) &&
      PASSWORD_REGEX.number(password) &&
      PASSWORD_REGEX.special(password)
    )
  }

  public static isConsistentPassword(password: string, confirmPassword: string): boolean {
    return password === confirmPassword
  }

  public static isValidPseudo(pseudo: string): boolean {
    return pseudo.trim().length >= 3
  }
}

export default ValidationService
