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
import GeneralLayout from "../components/general-layout/GeneralLayout";
import SmallStoryCard from "@/components/stories/SmallStoryCard";
import StoryViewer from "@/components/stories/StoryViewer";
import useProfilePage from "@/hooks/profile/useProfilePage";
import "./Profile.css";
import "./RegisterPage.css";

const Profile: React.FC = () => {
  const {
    profile,
    loading,
    myStories,
    totalViews,
    storiesLoading,
    friendsCount,
    pendingRequests,
    viewerGroup,
    updating,
    toast,
    editForm,
    showEditModal,
    showAvatarActionSheet,
    showDeleteStoriesAlert,
    showDeleteAccountAlert,
    setShowEditModal,
    setShowAvatarActionSheet,
    setShowDeleteStoriesAlert,
    setShowDeleteAccountAlert,
    setEditForm,
    openCreation,
    goToFriends,
    handleLogout,
    handleDeleteAccount,
    handleDeleteAllStories,
    handlePickAvatar,
    handleLocationUpdate,
    openEditModal,
    handleEditSubmit,
    openStoryGroup,
    closeViewer,
    deleteStory,
    dismissToast,
  } = useProfilePage();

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
                onClick={() => openStoryGroup(idx)}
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
              onClick={() => setShowAvatarActionSheet(true)}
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
              {profile?.bio ?? "Add a bio to tell people more about you!"}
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
          <span className="profile-stat-value">{myStories?.length ?? 0}</span>
          <span className="profile-stat-label">Snaps</span>
        </div>
        <button
          className="profile-stat-card profile-stat-card--friends"
          onClick={goToFriends}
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
          <span className="profile-stat-value">{totalViews??0}</span>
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
              handleDeleteAllStories();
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
        onDidDismiss={dismissToast}
      />
    </GeneralLayout>
  );
};

export default Profile;
