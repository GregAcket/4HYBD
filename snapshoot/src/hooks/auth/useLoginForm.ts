import { useMemo, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { LOGIN_SUCCESS_MESSAGE } from '@/lib/constants/success.constants'
import type { UserLogin } from '@/lib/types/user'
import AuthService from '@/services/auth/authService'
import ErrorService from '@/services/error/ErrorService'
import ValidationService from '@/services/validation/ValidationService'

const DEFAULT_VALUE: UserLogin = { email: '', password: '' }

const useLoginForm = () => {
  const history = useHistory()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<Record<string, string | undefined>>({})
  const [submitError, setSubmitError] = useState<string | undefined>()
  const [form, setForm] = useState<UserLogin>(DEFAULT_VALUE)

  const isButtonDisabled = useMemo(() => {
    const hasError = Object.values(formError).some(v => v !== undefined)
    return !form.email || !form.password || hasError
  }, [formError, form])

  const handleChange = (field: keyof UserLogin, value: string) => {
    setFormError(prev => ({ ...prev, [field]: undefined }))
    setSubmitError(undefined)

    if (field === 'email') {
      const error = ErrorService.getEmailError(value)
      if (error) setFormError(prev => ({ ...prev, email: error.title }))
    }

    if (field === 'password' && !ValidationService.isValidPassword(value)) {
      const error = ErrorService.getPasswordError(value)
      if (error) setFormError(prev => ({ ...prev, password: error.title }))
    }

    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    setSubmitError(undefined)
    const response = await AuthService.login(form)
    if (response === LOGIN_SUCCESS_MESSAGE) {
      setForm(DEFAULT_VALUE)
      history.replace('/tabs/messages')
    } else {
      setSubmitError(response?.title)
    }
  }

  return {
    showPassword, setShowPassword,
    formError,
    submitError,
    form,
    isButtonDisabled,
    handleChange,
    handleSubmit,
  }
}

export default useLoginForm
