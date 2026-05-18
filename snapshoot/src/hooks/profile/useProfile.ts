import { useEffect } from "react";
import useUserStore from "@/store/useUserStore";

const useProfile = () => {
  const { profile, loading, error, fetchProfile } = useUserStore();

  useEffect(() => {
    if (!profile && !loading) {
      fetchProfile();
    }
  }, [profile, loading, error, fetchProfile]);

  return { profile, loading, error, refetch: fetchProfile };
};

export default useProfile;
