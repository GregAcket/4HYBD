import { useState } from "react";
import {
  IonIcon,
  IonButton,
  IonAlert,
  IonToast,
  IonAvatar,
  IonSpinner,
  IonSkeletonText,
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonInput,
  IonTextarea,
  IonButtons,
  IonActionSheet,
} from "@ionic/react";
import {
  logOutOutline,
  createOutline,
  cameraOutline,
  locationOutline,
  mailOutline,
  appsOutline,
  trashOutline,
  personOutline,
  closeOutline,
  imagesOutline,
} from "ionicons/icons";
import { useHistory } from "react-router-dom";
import { Camera, MediaTypeSelection } from "@capacitor/camera";
import { Capacitor } from "@capacitor/core";
import type { MediaResult } from "@capacitor/camera";
import { Geolocation } from "@capacitor/geolocation";
import GeneralLayout from "../components/general-layout/GeneralLayout";
import SmallStoryCard from "@/components/stories/SmallStoryCard";
import StoryViewer from "@/components/stories/StoryViewer";
import useProfile from "@/hooks/profile/useProfile";
import useMyStories from "@/hooks/story/useMyStories";
import useDeleteStory from "@/hooks/story/useDeleteStory";
import useStoryViewer from "@/hooks/story/useStoryViewer";
import useReverseGeocode from "@/hooks/useReverseGeocode";
import useUserStore from "@/store/useUserStore";
import useContacts from "@/hooks/friends/useContacts";
import usePendingFriendRequests from "@/hooks/friends/usePendingFriendRequests";
import { uploadMedia } from "@/services/media/mediaService";
import UserService from "@/services/user/userService";
import AuthService from "@/services/auth/authService";
import ApiService from "@/services/api/ApiService";

import useStoryCreationStore from "@/store/useStoryCreationStore";
import useGeolocationConsentStore from "@/store/useGeolocationConsentStore";
import {
  STORIES_DELETE_SUCCESS_MESSAGE,
  USER_DELETE_SUCCESS_MESSAGE,
} from "@/lib/constants/success.constants";
import type { UpdateUserPayload } from "@/lib/types/user";
import "./Profile.css";
import "./RegisterPage.css";
import useDeleteAllStories from "@/hooks/story/useDeleteAllStories";

const Profile: React.FC = () => {
  const history = useHistory();
  const { profile, loading } = useProfile();

  const geoConsent = useGeolocationConsentStore((s) => s.consent);
  const openCreation = useStoryCreationStore((s) => s.open);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const { data: myStories, isLoading: storiesLoading } = useMyStories();
  const { data: contacts = [] } = useContacts();
  const friendsCount = contacts.filter((c) => c.status === "Accepted").length;
  const pendingRequests = usePendingFriendRequests();
  const {
    group: viewerGroup,
    openGroup,
    close: closeViewer,
  } = useStoryViewer();
  const { mutate: deleteStory } = useDeleteStory();
  const { reverseGeocode } = useReverseGeocode();

  const [showDeleteStoriesAlert, setShowDeleteStoriesAlert] = useState(false);
  const [showDeleteAccountAlert, setShowDeleteAccountAlert] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAvatarActionSheet, setShowAvatarActionSheet] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editForm, setEditForm] = useState({ pseudo: "", bio: "" });
  const [toast, setToast] = useState<{ message: string; color: string } | null>(
    null,
  );
  const { mutate: deleteAllStories } = useDeleteAllStories();

  const handleLogout = () => {
    AuthService.logout();
    history.replace("/login");
  };

  const handleDeleteAccount = async () => {
    const userId = ApiService.getUserId();
    if (!userId) return;
    const res = await UserService.deleteAccount(userId);
    if (res === USER_DELETE_SUCCESS_MESSAGE) {
      AuthService.logout();
      history.replace("/login");
    } else {
      setToast({ message: res.title, color: "danger" });
    }
  };

  const handleAvatarChange = () => setShowAvatarActionSheet(true);

  const handlePickAvatar = async (source: "camera" | "gallery") => {
    try {
      let picked: MediaResult;
      if (source === "camera") {
        picked = await Camera.takePhoto({ quality: 80 });
      } else {
        const result = await Camera.chooseFromGallery({
          mediaType: MediaTypeSelection.Photo,
        });
        if (!result.results.length) return;
        picked = result.results[0];
      }
      setUpdating(true);
      const nativeUri = picked.uri ?? picked.webPath;
      if (!nativeUri) throw new Error("No URI");
      const webUrl = Capacitor.isNativePlatform()
        ? Capacitor.convertFileSrc(nativeUri)
        : (picked.webPath ?? nativeUri);
      const response = await fetch(webUrl);
      if (!response.ok) throw new Error(`fetch ${response.status}`);
      const blob = await response.blob();
      const mimeType = blob.type || "image/jpeg";
      const url = await uploadMedia(blob, mimeType);
      const success = await updateProfile({ avatarUrl: url });
      setToast({
        message: success
          ? "Photo de profil mise à jour"
          : "Erreur lors de la mise à jour",
        color: success ? "success" : "danger",
      });
    } catch (e) {
      console.error("[Avatar] error:", e);
      setToast({
        message: "Impossible de mettre à jour la photo",
        color: "danger",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleLocationUpdate = async () => {
    if (geoConsent !== "granted") {
      setToast({
        message:
          "Géolocalisation non activée. Activez-la dans les paramètres de l'appareil.",
        color: "warning",
      });
      return;
    }
    try {
      setUpdating(true);
      const { coords } = await Geolocation.getCurrentPosition({
        timeout: 10000,
      });
      const { location } = await reverseGeocode(
        coords.latitude,
        coords.longitude,
      );
      if (!location) {
        setToast({
          message: "Impossible de déterminer la localisation",
          color: "danger",
        });
        return;
      }
      const success = await updateProfile({
        location,
        lat: coords.latitude,
        lng: coords.longitude,
      });
      setToast({
        message: success
          ? `Localisation mise à jour : ${location}`
          : "Erreur lors de la mise à jour",
        color: success ? "success" : "danger",
      });
    } catch {
      setToast({
        message: "Impossible de récupérer la localisation",
        color: "danger",
      });
    } finally {
      setUpdating(false);
    }
  };

  const openEditModal = () => {
    setEditForm({
      pseudo: profile?.pseudo ?? "",
      bio: profile?.bio ?? "",
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async () => {
    const payload: UpdateUserPayload = {};
    if (editForm.pseudo !== (profile?.pseudo ?? ""))
      payload.pseudo = editForm.pseudo;
    if (editForm.bio !== (profile?.bio ?? "")) payload.bio = editForm.bio;
    if (Object.keys(payload).length === 0) {
      setShowEditModal(false);
      return;
    }
    setUpdating(true);
    const success = await updateProfile(payload);
    setUpdating(false);
    if (success) {
      setShowEditModal(false);
      setToast({ message: "Profil mis à jour", color: "success" });
    } else {
      setToast({ message: "Erreur lors de la mise à jour", color: "danger" });
    }
  };

  const buildStoryGroup = (startIdx: number) => ({
    author_id: profile!.uid,
    author_pseudo: profile!.pseudo,
    author_avatar_url: profile?.avatarUrl ?? null,
    stories: (myStories ?? [])
      .slice(startIdx)
      .concat((myStories ?? []).slice(0, startIdx))
      .map((s) => ({
        ...s,
        author_avatar_url: profile?.avatarUrl ?? s.author_avatar_url,
      })),
  });

  const renderMyStories = () => {
    if (storiesLoading) {
      return (
        <div className="profile-stories-scroll">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="profile-story-card-wrapper"
            >
              <IonSkeletonText
                animated
                style={{ borderRadius: 12, height: "173px" }}
              />
            </div>
          ))}
        </div>
      );
    }
    if (myStories && myStories.length > 0) {
      return (
        <div className="profile-stories-scroll">
          {myStories.map((story, idx) => (
            <div
              key={story.id}
              className="profile-story-card-wrapper"
            >
              <SmallStoryCard
                story={{
                  ...story,
                  author_avatar_url:
                    profile?.avatarUrl ?? story.author_avatar_url,
                }}
                onClick={() => openGroup(buildStoryGroup(idx))}
              />
            </div>
          ))}
        </div>
      );
    }
    return (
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
    );
  };

  const logoutAction = (
    <IonButton
      fill="clear"
      size="default"
      className="profile-settings-btn"
      onClick={handleLogout}
    >
      <IonIcon icon={logOutOutline} />
    </IonButton>
  );

  if (loading) {
    return (
      <GeneralLayout
        title="Profile"
        actions={logoutAction}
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
      actions={logoutAction}
    >
      {/* ── User card ── */}
      <div className="profile-card">
        <IonButton
          fill="clear"
          size="small"
          className="profile-edit-btn"
          onClick={openEditModal}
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
                <div className="profile-avatar-placeholder">📷</div>
              )}
            </IonAvatar>
            <button
              className="profile-avatar-badge"
              onClick={handleAvatarChange}
            >
              {updating ? (
                <IonSpinner
                  name="crescent"
                  style={{ width: 14, height: 14, color: "#fff" }}
                />
              ) : (
                <IonIcon icon={cameraOutline} />
              )}
            </button>
          </div>

          <div className="profile-info">
            <p className="profile-display-pseudo">@{profile?.pseudo ?? "—"}</p>
            <p className="profile-bio">
              {profile?.bio ?? "📦 Living life one snap at a time ✨"}
            </p>
          </div>
        </div>

        <div className="profile-card-bottom">
          <button
            className="profile-meta-item profile-meta-item--clickable"
            onClick={handleLocationUpdate}
          >
            <IonIcon icon={locationOutline} />
            {profile?.location ?? "Paris, France"}
          </button>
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
        <button
          className="profile-stat-card profile-stat-card--friends"
          onClick={() => history.push("/friends")}
        >
          <span className="profile-stat-value">{friendsCount}</span>
          <span className="profile-stat-label">Friends</span>
          {pendingRequests > 0 && (
            <span className="profile-stat-badge">
              {pendingRequests > 99 ? "99+" : pendingRequests}
            </span>
          )}
        </button>
        <div className="profile-stat-card">
          <span className="profile-stat-value">{profile?.viewsCount ?? 0}</span>
          <span className="profile-stat-label">Views</span>
        </div>
      </div>

      {/* ── My Stories ── */}
      <div className="profile-section-header">
        <IonIcon icon={appsOutline} />
        <span className="profile-section-title">My Stories</span>
        {myStories && myStories.length > 0 && (
          <span
            className="profile-section-count"
            style={{ marginLeft: "auto" }}
          >
            {myStories.length}
          </span>
        )}
      </div>

      {renderMyStories()}

      {viewerGroup && (
        <StoryViewer
          group={viewerGroup}
          onClose={closeViewer}
          onDelete={(storyId) => deleteStory(storyId)}
        />
      )}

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
          <IonIcon icon={personOutline} />
          Delete my account
        </button>
      </div>

      {/* ── Edit modal ── */}
      <IonModal
        isOpen={showEditModal}
        onDidDismiss={() => setShowEditModal(false)}
      >
        <IonHeader>
          <IonToolbar className="profile-modal-toolbar">
            <IonTitle>Modifier le profil</IonTitle>
            <IonButtons slot="end">
              <IonButton
                fill="clear"
                onClick={() => setShowEditModal(false)}
              >
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="profile-modal-content">
          <div className="profile-modal-fields">
            <div className="profile-modal-field">
              <IonInput
                label="Pseudo"
                labelPlacement="stacked"
                className="profile-modal-input"
                value={editForm.pseudo}
                maxlength={30}
                onIonInput={(e) =>
                  setEditForm((f) => ({ ...f, pseudo: e.detail.value ?? "" }))
                }
              />
            </div>
            <div className="profile-modal-field">
              <IonTextarea
                label="Bio"
                labelPlacement="stacked"
                className="profile-modal-input"
                value={editForm.bio}
                maxlength={160}
                rows={3}
                onIonInput={(e) =>
                  setEditForm((f) => ({ ...f, bio: e.detail.value ?? "" }))
                }
              />
            </div>
          </div>
          <IonButton
            expand="block"
            className="profile-modal-save-btn register-btn"
            onClick={handleEditSubmit}
            disabled={updating}
          >
            {updating ? <IonSpinner name="crescent" /> : "Enregistrer"}
          </IonButton>
        </IonContent>
      </IonModal>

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
            handler: () => {
              setShowDeleteStoriesAlert(false);
              deleteAllStories(undefined, {
                onSuccess: () =>
                  setToast({
                    message: STORIES_DELETE_SUCCESS_MESSAGE.title,
                    color: "success",
                  }),
                onError: () =>
                  setToast({
                    message: "Erreur lors de la suppression",
                    color: "danger",
                  }),
              });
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

      <IonActionSheet
        isOpen={showAvatarActionSheet}
        onDidDismiss={() => setShowAvatarActionSheet(false)}
        header="Photo de profil"
        buttons={[
          {
            text: "Prendre une photo",
            icon: cameraOutline,
            handler: () => handlePickAvatar("camera"),
          },
          {
            text: "Choisir depuis la galerie",
            icon: imagesOutline,
            handler: () => handlePickAvatar("gallery"),
          },
          { text: "Annuler", role: "cancel" },
        ]}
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
