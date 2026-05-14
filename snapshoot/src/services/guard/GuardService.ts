import ApiService from '@/services/api/ApiService'
import useAuthStore from '@/store/useAuthStore'

class GuardService {
  public static shouldRedirect(): boolean {
    return !ApiService.hasBearerToken() || !useAuthStore.getState().isAuthenticated
  }
}

export default GuardService
