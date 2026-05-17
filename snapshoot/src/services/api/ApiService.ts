import { Preferences } from '@capacitor/preferences'
import axiosInstance from './axiosInstance'
import useAuthStore from '@/store/useAuthStore'

const TOKEN_KEY = 'token'

class ApiService {
  private static _token: string | undefined = undefined

  public static async store(token: string): Promise<void> {
    this._token = token
    await Preferences.set({ key: TOKEN_KEY, value: token })
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`
    useAuthStore.getState().setIsAuthenticated(true)
  }

  public static async deleteToken(): Promise<void> {
    this._token = undefined
    await Preferences.remove({ key: TOKEN_KEY })
    delete axiosInstance.defaults.headers.common['Authorization']
    useAuthStore.getState().setIsAuthenticated(false)
  }

  public static hasBearerToken(): boolean {
    return !!this._token
  }

  public static isSessionActive(): boolean {
    if (!this._token) return false
    try {
      const payload = JSON.parse(atob(this._token.split('.')[1]))
      return payload.exp * 1000 > Date.now()
    } catch {
      return false
    }
  }

  public static getToken(): string | undefined {
    return this._token
  }

  public static getUserId(): string | null {
    if (!this._token) return null
    try {
      const payload = JSON.parse(atob(this._token.split('.')[1]))
      return payload.sub ?? null
    } catch {
      return null
    }
  }

  // Appelé une seule fois au démarrage dans main.tsx avant le premier render
  public static async init(): Promise<void> {
    const { value } = await Preferences.get({ key: TOKEN_KEY })
    if (!value) return
    this._token = value
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${value}`
    if (this.isSessionActive()) {
      useAuthStore.getState().setIsAuthenticated(true)
    } else {
      await this.deleteToken()
    }
  }
}

export default ApiService
