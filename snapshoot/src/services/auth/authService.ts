import axiosInstance from '@/services/api/axiosInstance'
import ApiService from '@/services/api/ApiService'
import useUserStore from '@/store/useUserStore'
import queryClient from '@/lib/queryClient'
import ErrorService from '@/services/error/ErrorService'
import { LOGIN_SUCCESS_MESSAGE, REGISTER_SUCCESS_MESSAGE } from '@/lib/constants/success.constants'
import type { Message } from '@/lib/types/text'
import type { UserLogin, UserRegister } from '@/lib/types/user'
import { AxiosError } from 'axios'

class AuthService {
  public static async register(payload: Omit<UserRegister, 'confirmPassword'>): Promise<Message> {
    try {
      const res = await axiosInstance.post('/api/auth/register', {
        email: payload.email,
        password: payload.password,
        pseudo: payload.pseudo,
      })
      if (res.status === 201) {
        await this.login({ email: payload.email, password: payload.password })
        return REGISTER_SUCCESS_MESSAGE
      }
      return ErrorService.getAuthError(res.status)
    } catch (e) {
      const status = (e as AxiosError)?.response?.status ?? 500
      return ErrorService.getAuthError(status)
    }
  }

  public static async login(payload: UserLogin): Promise<Message> {
    try {
      const res = await axiosInstance.post('/api/auth/login', {
        email: payload.email,
        password: payload.password,
      })
      if (res.status === 200) {
        await ApiService.store(res.data.accessToken)
        queryClient.clear()
        useUserStore.getState().fetchProfile()
        return LOGIN_SUCCESS_MESSAGE
      }
      return ErrorService.getAuthError(res.status)
    } catch (e) {
      const status = (e as AxiosError)?.response?.status ?? 500
      return ErrorService.getAuthError(status)
    }
  }

  public static logout(): void {
    ApiService.deleteToken()
    useUserStore.getState().clearProfile()
    queryClient.clear()
  }
}

export default AuthService
