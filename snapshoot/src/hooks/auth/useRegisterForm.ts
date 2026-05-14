import { useMemo, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { REGISTER_SUCCESS_MESSAGE } from '@/lib/constants/success.constants'
import type { UserRegister } from '@/lib/types/user'
import AuthService from '@/services/auth/authService'
import ErrorService from '@/services/error/ErrorService'

const DEFAULT_VALUE: UserRegister = {
  email: '',
  password: '',
  confirmPassword: '',
  pseudo: '',
}

const useRegisterForm = () => {
  const history = useHistory()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formError, setFormError] = useState<Record<string, string | undefined>>({})
  const [submitError, setSubmitError] = useState<string | undefined>()
  const [form, setForm] = useState<UserRegister>(DEFAULT_VALUE)

  const isButtonDisabled = useMemo(() => {
    const hasError = Object.values(formError).some(v => v !== undefined)
    const isEmpty = !form.email || !form.password || !form.confirmPassword || !form.pseudo
    return isEmpty || hasError
  }, [formError, form])

  const validateField = (field: keyof UserRegister, value: string, current: UserRegister): string | undefined => {
    const pwd = field === 'password' ? value : current.password
    const confirm = field === 'confirmPassword' ? value : current.confirmPassword
    const validators: Partial<Record<keyof UserRegister, () => string | undefined>> = {
      email: () => ErrorService.getEmailError(value)?.title,
      pseudo: () => ErrorService.getPseudoError(value)?.title,
      password: () => ErrorService.getPasswordError(value)?.title,
      confirmPassword: () => ErrorService.getPasswordError(pwd, confirm)?.title,
    }
    return validators[field]?.()
  }

  const handleChange = (field: keyof UserRegister, value: string) => {
    setSubmitError(undefined)
    setForm(prev => {
      const next = { ...prev, [field]: value }
      const error = validateField(field, value, prev)
      setFormError(fe => ({ ...fe, [field]: error }))
      return next
    })
  }

  const handleSubmit = async () => {
    setSubmitError(undefined)
    const response = await AuthService.register({
      email: form.email,
      password: form.password,
      pseudo: form.pseudo,
    })
    if (response === REGISTER_SUCCESS_MESSAGE) {
      setForm(DEFAULT_VALUE)
      history.replace('/tabs/messages')
    } else {
      setSubmitError(response?.title)
    }
  }

  return {
    showPassword, setShowPassword,
    showConfirmPassword, setShowConfirmPassword,
    formError,
    submitError,
    form,
    isButtonDisabled,
    handleChange,
    handleSubmit,
  }
}

export default useRegisterForm
