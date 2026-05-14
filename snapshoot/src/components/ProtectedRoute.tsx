import { Redirect } from 'react-router-dom'
import GuardService from '@/services/guard/GuardService'

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (GuardService.shouldRedirect()) {
    return <Redirect to="/login" />
  }
  return <>{children}</>
}

export default ProtectedRoute
