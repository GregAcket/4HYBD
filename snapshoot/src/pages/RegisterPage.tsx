import { useState } from 'react'
import { IonContent, IonPage, IonInput, IonButton, IonSpinner, IonToast, IonIcon } from '@ionic/react'
import { eyeOutline, eyeOffOutline } from 'ionicons/icons'
import { useHistory } from 'react-router-dom'
import useRegisterForm from '@/hooks/auth/useRegisterForm'
import './RegisterPage.css'

const RegisterPage: React.FC = () => {
  const history = useHistory()
  const { form, formError, submitError, isButtonDisabled, handleChange, handleSubmit,
          showPassword, setShowPassword, showConfirmPassword, setShowConfirmPassword } = useRegisterForm()
  const [loading, setLoading] = useState(false)

  const onSubmit = async () => {
    setLoading(true)
    await handleSubmit()
    setLoading(false)
  }

  return (
    <IonPage>
      <IonContent className="register-content">
        <div className="register-wrapper">

          <div className="register-logo">📸</div>
          <h1 className="register-title">Snapshoot</h1>
          <p className="register-subtitle">Crée ton compte et rejoins la communauté</p>

          <div className="register-form">

            <IonInput
              className={`register-field ${formError?.pseudo ? 'field-error' : ''}`}
              placeholder="Pseudo"
              value={form.pseudo}
              onIonInput={e => handleChange('pseudo', e.detail.value ?? '')}
              autocomplete="username"
            />
            {formError?.pseudo && <p className="register-field-error">{formError.pseudo}</p>}

            <IonInput
              className={`register-field ${formError?.email ? 'field-error' : ''}`}
              type="email"
              placeholder="Adresse e-mail"
              value={form.email}
              onIonInput={e => handleChange('email', e.detail.value ?? '')}
              autocomplete="email"
            />
            {formError?.email && <p className="register-field-error">{formError.email}</p>}

            <IonInput
              className={`register-field ${formError?.password ? 'field-error' : ''}`}
              type={showPassword ? 'text' : 'password'}
              placeholder="Mot de passe (12 car. min.)"
              value={form.password}
              onIonInput={e => handleChange('password', e.detail.value ?? '')}
              autocomplete="new-password"
            >
              <IonButton slot="end" fill="clear" size="small"
                         onClick={() => setShowPassword(!showPassword)}>
                <IonIcon icon={showPassword ? eyeOffOutline : eyeOutline} />
              </IonButton>
            </IonInput>
            {formError?.password && <p className="register-field-error">{formError.password}</p>}

            <IonInput
              className={`register-field ${formError?.confirmPassword ? 'field-error' : ''}`}
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirmer le mot de passe"
              value={form.confirmPassword}
              onIonInput={e => handleChange('confirmPassword', e.detail.value ?? '')}
              autocomplete="new-password"
              onKeyDown={e => e.key === 'Enter' && !isButtonDisabled && onSubmit()}
            >
              <IonButton slot="end" fill="clear" size="small"
                         onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                <IonIcon icon={showConfirmPassword ? eyeOffOutline : eyeOutline} />
              </IonButton>
            </IonInput>
            {formError?.confirmPassword && <p className="register-field-error">{formError.confirmPassword}</p>}

            <IonButton
              className="register-btn"
              expand="block"
              onClick={onSubmit}
              disabled={isButtonDisabled || loading}
            >
              {loading ? <IonSpinner name="crescent" /> : 'Créer mon compte'}
            </IonButton>
          </div>

          <p className="register-login-link">
            Déjà un compte ?{' '}
            <IonButton fill="clear" size="small" className="link-btn"
                       onClick={() => history.replace('/login')}>
              Se connecter
            </IonButton>
          </p>

        </div>
      </IonContent>

      <IonToast
        isOpen={!!submitError}
        message={submitError}
        duration={3000}
        color="danger"
        position="top"
        onDidDismiss={() => {}}
      />
    </IonPage>
  )
}

export default RegisterPage
