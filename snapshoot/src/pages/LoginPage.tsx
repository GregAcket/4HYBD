import { useState } from "react";
import {
  IonContent,
  IonPage,
  IonInput,
  IonButton,
  IonSpinner,
  IonToast,
  IonIcon,
} from "@ionic/react";
import { eyeOutline, eyeOffOutline } from "ionicons/icons";
import { useHistory } from "react-router-dom";
import useLoginForm from "@/hooks/auth/useLoginForm";
import "./RegisterPage.css";

const LoginPage: React.FC = () => {
  const history = useHistory();
  const {
    form,
    formError,
    submitError,
    isButtonDisabled,
    handleChange,
    handleSubmit,
    showPassword,
    setShowPassword,
  } = useLoginForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setLoading(true);
    await handleSubmit();
    setLoading(false);
  };

  return (
    <IonPage>
      <IonContent className="register-content">
        <div className="register-wrapper">
          <div className="register-logo">📸</div>
          <h1 className="register-title">Snapshoot</h1>
          <p className="register-subtitle">Content de te revoir !</p>

          <div className="register-form">
            <IonInput
              className={`register-field ${formError?.email ? "field-error" : ""}`}
              type="email"
              placeholder="Adresse e-mail"
              value={form.email}
              onIonInput={(e) => handleChange("email", e.detail.value ?? "")}
              autocomplete="email"
            />
            {formError?.email && (
              <p className="register-field-error">{formError.email}</p>
            )}

            <IonInput
              className={`register-field ${formError?.password ? "field-error" : ""}`}
              type={showPassword ? "text" : "password"}
              placeholder="Mot de passe"
              value={form.password}
              onIonInput={(e) => handleChange("password", e.detail.value ?? "")}
              autocomplete="current-password"
              onKeyDown={(e) =>
                e.key === "Enter" && !isButtonDisabled && onSubmit()
              }
            >
              <IonButton
                slot="end"
                fill="clear"
                size="small"
                onClick={() => setShowPassword(!showPassword)}
              >
                <IonIcon icon={showPassword ? eyeOffOutline : eyeOutline} />
              </IonButton>
            </IonInput>
            {formError?.password && (
              <p className="register-field-error">{formError.password}</p>
            )}

            <IonButton
              className="register-btn"
              expand="block"
              onClick={onSubmit}
              disabled={isButtonDisabled || loading}
            >
              {loading ? <IonSpinner name="crescent" /> : "Se connecter"}
            </IonButton>
          </div>

          <p className="register-login-link">
            Pas encore de compte ?{" "}
            <IonButton
              fill="clear"
              size="small"
              className="link-btn"
              onClick={() => history.replace("/register")}
            >
              S&apos;inscrire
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
  );
};

export default LoginPage;
