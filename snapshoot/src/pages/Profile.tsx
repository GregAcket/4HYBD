import { useState } from "react";
import {
  IonIcon,
  IonButton,
  IonAlert,
  IonToast,
  IonAvatar,
  IonSpinner,
} from "@ionic/react";
import {
  settingsOutline,
  createOutline,
  cameraOutline,
  locationOutline,
  mailOutline,
  appsOutline,
  trashOutline,
  personRemoveOutline,
} from "ionicons/icons";
import { useHistory } from "react-router-dom";
import GeneralLayout from "../components/general-layout/GeneralLayout";
import useProfile from "@/hooks/profile/useProfile";
import UserService from "@/services/user/userService";
import AuthService from "@/services/auth/authService";
import ApiService from "@/services/api/ApiService";
import useStoryCreationStore from "@/store/useStoryCreationStore";
import "./Profile.css";
import "./RegisterPage.css";

const Profile: React.FC = () => {
  const history = useHistory();
  const { profile, loading } = useProfile();
  const openCreation = useStoryCreationStore((s) => s.open);
  const [showDeleteStoriesAlert, setShowDeleteStoriesAlert] = useState(false);
  const [showDeleteAccountAlert, setShowDeleteAccountAlert] = useState(false);
  const [toast, setToast] = useState<{ message: string; color: string } | null>(
    null,
  );

  const handleLogout = () => {
    AuthService.logout();
    history.replace("/login");
  };

  const handleDeleteStories = async () => {
    const userId = ApiService.getUserId();
    if (!userId) return;
    const res = await UserService.deleteAllStories(userId);
    setToast({
      message: res.title,
      color: res.title.includes("succès") ? "success" : "danger",
    });
  };

  const handleDeleteAccount = async () => {
    const userId = ApiService.getUserId();
    if (!userId) return;
    const res = await UserService.deleteAccount(userId);
    if (res.title.includes("succès")) {
      AuthService.logout();
      history.replace("/login");
    } else {
      setToast({ message: res.title, color: "danger" });
    }
  };

  const settingsAction = (
    <IonButton
      fill="clear"
      size="small"
      className="profile-settings-btn"
      onClick={handleLogout}
    >
      <IonIcon icon={settingsOutline} />
    </IonButton>
  );

  if (loading) {
    return (
      <GeneralLayout
        title="Profile"
        actions={settingsAction}
      >
        <div
          style={{ display: "flex", justifyContent: "center", paddingTop: 48 }}
        >
          <IonSpinner name="crescent" />
        </div>
      </GeneralLayout>
    );
  }

  return (
    <GeneralLayout
      title="Profile"
      actions={settingsAction}
    >
      {/* ── User card ── */}
      <div className="profile-card">
        <IonButton
          fill="clear"
          size="small"
          className="profile-edit-btn"
        >
          <IonIcon icon={createOutline} />
        </IonButton>

        <div className="profile-card-top">
          <div className="profile-avatar-wrapper">
            <IonAvatar className="profile-avatar">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt="avatar"
                />
              ) : (
                <div className="profile-avatar-placeholder" />
              )}
            </IonAvatar>
            <div className="profile-avatar-badge">
              <IonIcon icon={cameraOutline} />
            </div>
          </div>

          <div className="profile-info">
            <p className="profile-display-pseudo">@{profile?.pseudo ?? "—"}</p>
            <p className="profile-bio">
              {profile?.bio ?? "📦 Living life one snap at a time ✨"}
            </p>
          </div>
        </div>

        <div className="profile-card-bottom">
          <span className="profile-meta-item">
            <IonIcon icon={locationOutline} />
            {profile?.location ?? "Paris, France"}
          </span>
          <span className="profile-meta-separator">·</span>
          <span className="profile-meta-item">
            <IonIcon icon={mailOutline} />
            {profile?.email ?? ""}
          </span>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="profile-stats">
        <div className="profile-stat-card">
          <span className="profile-stat-value">{profile?.snapsCount ?? 0}</span>
          <span className="profile-stat-label">Snaps</span>
        </div>
        <div className="profile-stat-card">
          <span className="profile-stat-value">
            {profile?.friendsCount ?? 4}
          </span>
          <span className="profile-stat-label">Friends</span>
        </div>
        <div className="profile-stat-card">
          <span className="profile-stat-value">{profile?.viewsCount ?? 0}</span>
          <span className="profile-stat-label">Views</span>
        </div>
      </div>

      {/* ── My Stories ── */}
      <div className="profile-section-header">
        <IonIcon icon={appsOutline} />
        <span className="profile-section-title">My Stories</span>
      </div>
      <div className="profile-stories-card">
        <IonIcon
          icon={cameraOutline}
          className="profile-stories-empty-icon"
        />
        <p className="profile-stories-empty-text">No snaps yet</p>
        <IonButton
          className="register-btn"
          size="small"
          onClick={openCreation}
        >
          Take a snap
        </IonButton>
      </div>

      {/* ── Danger Zone ── */}
      <div className="profile-danger-zone">
        <p className="profile-danger-label">Danger Zone</p>
        <button
          className="profile-danger-item"
          onClick={() => setShowDeleteStoriesAlert(true)}
        >
          <IonIcon icon={trashOutline} />
          Delete all my stories
        </button>
        <button
          className="profile-danger-item"
          onClick={() => setShowDeleteAccountAlert(true)}
        >
          <IonIcon icon={personRemoveOutline} />
          Delete my account
        </button>
      </div>

      {/* ── Alerts ── */}
      <IonAlert
        isOpen={showDeleteStoriesAlert}
        header="Supprimer toutes les stories ?"
        message="Cette action est irréversible."
        buttons={[
          {
            text: "Annuler",
            role: "cancel",
            handler: () => setShowDeleteStoriesAlert(false),
          },
          {
            text: "Supprimer",
            role: "destructive",
            handler: async () => {
              setShowDeleteStoriesAlert(false);
              await handleDeleteStories();
            },
          },
        ]}
        onDidDismiss={() => setShowDeleteStoriesAlert(false)}
      />

      <IonAlert
        isOpen={showDeleteAccountAlert}
        header="Supprimer mon compte ?"
        message="Cette action est irréversible. Toutes vos données seront perdues."
        buttons={[
          {
            text: "Annuler",
            role: "cancel",
            handler: () => setShowDeleteAccountAlert(false),
          },
          {
            text: "Supprimer",
            role: "destructive",
            handler: async () => {
              setShowDeleteAccountAlert(false);
              await handleDeleteAccount();
            },
          },
        ]}
        onDidDismiss={() => setShowDeleteAccountAlert(false)}
      />

      <IonToast
        isOpen={!!toast}
        message={toast?.message}
        duration={3000}
        color={toast?.color ?? "danger"}
        position="top"
        onDidDismiss={() => setToast(null)}
      />
    </GeneralLayout>
  );
};

export default Profile;
