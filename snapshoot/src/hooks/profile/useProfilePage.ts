import { useMemo, useState } from "react";
import { useHistory } from "react-router-dom";
import { Camera, MediaTypeSelection } from "@capacitor/camera";
import type { MediaResult } from "@capacitor/camera";
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import useProfile from "@/hooks/profile/useProfile";
import useMyStories from "@/hooks/story/useMyStories";
import useDeleteStory from "@/hooks/story/useDeleteStory";
import useDeleteAllStories from "@/hooks/story/useDeleteAllStories";
import useStoryViewer from "@/hooks/story/useStoryViewer";
import useReverseGeocode from "@/hooks/useReverseGeocode";
import useUserStore from "@/store/useUserStore";
import useContacts from "@/hooks/friends/useContacts";
import usePendingFriendRequests from "@/hooks/friends/usePendingFriendRequests";
import useStoryCreationStore from "@/store/useStoryCreationStore";
import useGeolocationConsentStore from "@/store/useGeolocationConsentStore";
import { uploadMedia } from "@/services/media/mediaService";
import UserService from "@/services/user/userService";
import AuthService from "@/services/auth/authService";
import ApiService from "@/services/api/ApiService";
import {
  STORIES_DELETE_SUCCESS_MESSAGE,
  USER_DELETE_SUCCESS_MESSAGE,
} from "@/lib/constants/success.constants";
import type { UpdateUserPayload } from "@/lib/types/user";

type Toast = { message: string; color: string };
type EditForm = { pseudo: string; bio: string };

const useProfilePage = () => {
  const history = useHistory();
  const { profile, loading } = useProfile();

  const geoConsent = useGeolocationConsentStore((s) => s.consent);
  const openCreation = useStoryCreationStore((s) => s.open);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const { data: myStories, isLoading: storiesLoading } = useMyStories();
  const { data: contacts = [] } = useContacts();
  const friendsCount = contacts.filter((c) => c.status === "Accepted").length;
  const pendingRequests = usePendingFriendRequests();
  const { group: viewerGroup, openGroup, close: closeViewer } = useStoryViewer();
  const { mutate: deleteStory } = useDeleteStory();
  const { mutate: deleteAllStories } = useDeleteAllStories();
  const { reverseGeocode } = useReverseGeocode();

  const [showDeleteStoriesAlert, setShowDeleteStoriesAlert] = useState(false);
  const [showDeleteAccountAlert, setShowDeleteAccountAlert] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAvatarActionSheet, setShowAvatarActionSheet] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editForm, setEditForm] = useState<EditForm>({ pseudo: "", bio: "" });
  const [toast, setToast] = useState<Toast | null>(null);

  const totalViews = useMemo(() => {
    return myStories?.reduce((sum, s) => sum + s.view_count, 0) ?? 0;
  }, [myStories]);

  const goToFriends = () => history.push("/friends");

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

  const handleDeleteAllStories = () => {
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
  };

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

  const openStoryGroup = (startIdx: number) => {
    if (!profile) return;
    const stories = myStories ?? [];
    openGroup({
      author_id: profile.uid,
      author_pseudo: profile.pseudo,
      author_avatar_url: profile.avatarUrl ?? null,
      stories: stories
        .slice(startIdx)
        .concat(stories.slice(0, startIdx))
        .map((s) => ({
          ...s,
          author_avatar_url: profile.avatarUrl ?? s.author_avatar_url,
        })),
    });
  };

  const dismissToast = () => setToast(null);

  return {
    // data
    profile,
    loading,
    myStories,
    storiesLoading,
    friendsCount,
    pendingRequests,
    viewerGroup,
    updating,
    toast,
    editForm,
    totalViews,
    // ui state
    showEditModal,
    showAvatarActionSheet,
    showDeleteStoriesAlert,
    showDeleteAccountAlert,
    setShowEditModal,
    setShowAvatarActionSheet,
    setShowDeleteStoriesAlert,
    setShowDeleteAccountAlert,
    setEditForm,
    // actions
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
  };
};

export default useProfilePage;
