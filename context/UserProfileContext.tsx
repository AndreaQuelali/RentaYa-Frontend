import React, { createContext, useContext, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { useAuthStore, UserProfile } from '@/hooks/auth/useAuthStore';

interface UserProfileContextType {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  uploadProfileImage: (uri: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearProfile: () => void;
  setProfileFromLogin: (userData: any) => void;
}

export const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export function UserProfileProvider({ children }: { children: React.ReactNode }) {
  const { user, updateUser } = useAuth();
  
  const profile = useAuthStore((state) => state.profile);
  const loading = useAuthStore((state) => state.profileLoading);
  const error = useAuthStore((state) => state.profileError);
  
  const setProfile = useAuthStore((state) => state.setProfile);
  const setLoading = useAuthStore((state) => state.setProfileLoading);
  const setError = useAuthStore((state) => state.setProfileError);

  useEffect(() => {
    if (user?.id) {
      if (!profile || profile.id !== user.id || profile.profilePhoto !== user.profilePhoto) {
        const userProfile: UserProfile = {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone || '',
          profilePhoto: user.profilePhoto || null,
          verificationStatus: user.statusVerification || 'pending',
          createdAt: (user as any).createdAt || new Date().toISOString(),
          updatedAt: (user as any).updatedAt || new Date().toISOString(),
        };
        setProfile(userProfile);
        setLoading(false);
      }
    } else if (!user && profile) {
      setProfile(null);
    }
  }, [user?.id, user?.profilePhoto, user?.fullName, user?.phone, user?.email]);

  const fetchProfile = useCallback(async () => {
    if (!user?.id) {
      return;
    }
    setLoading(true);
    try {
      const response = await api.get('/api/users/profile');
      const fetchedProfile = response.data.data as UserProfile;
      if (fetchedProfile.id !== user.id) {
        throw new Error('Profile mismatch during manual fetch');
      }
      setProfile(fetchedProfile);
    } catch (err) {
      console.error('[Profile] Error in manual fetch:', err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [user?.id, setProfile, setLoading]);

  const updateProfile = useCallback(async (data: Partial<UserProfile>) => {
    try {
      const response = await api.put('/api/users/profile', data);
      const updatedProfile = response.data.data as UserProfile;
      
      if (user?.id && updatedProfile.id === user.id) {
        setProfile(updatedProfile);
        await updateUser({
          fullName: updatedProfile.fullName,
          phone: updatedProfile.phone,
          email: updatedProfile.email,
        });
      }
    } catch (err: any) {
      console.error('[Profile] Error updating profile:', err);
      throw err;
    }
  }, [user?.id, setProfile, updateUser]);

  const uploadProfileImage = useCallback(async (uri: string) => {
    try {
      const formData = new FormData();
      const filename = uri.split('/').pop() || 'profile.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      formData.append('profileImage', {
        uri,
        name: filename,
        type,
      } as any);

      const response = await api.post('/api/users/profile/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const updatedProfile = response.data.data as UserProfile;
      
      if (user?.id && updatedProfile.id === user.id) {
        setProfile(updatedProfile);
        await updateUser({ 
          profilePhoto: updatedProfile.profilePhoto 
        } as any);
      }
    } catch (err: any) {
      console.error('[Profile] Error uploading profile image:', err);
      throw err;
    }
  }, [user?.id, setProfile, updateUser]);

  const refreshProfile = useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  const clearProfile = useCallback(() => {
    setProfile(null);
    setLoading(false);
    setError(null);
  }, [setProfile, setLoading, setError]);

  const setProfileFromLogin = useCallback((userData: any) => {
    const userProfile: UserProfile = {
      id: userData.id,
      email: userData.email,
      fullName: userData.fullName,
      phone: userData.phone || '',
      profilePhoto: userData.profilePhoto || null,
      verificationStatus: userData.statusVerification || 'pending',
      createdAt: userData.createdAt || new Date().toISOString(),
      updatedAt: userData.updatedAt || new Date().toISOString(),
    };
    setProfile(userProfile);
    setLoading(false);
    setError(null);
  }, [setProfile, setLoading, setError]);

  return (
    <UserProfileContext.Provider
      value={{
        profile,
        loading,
        error,
        fetchProfile,
        updateProfile,
        uploadProfileImage,
        refreshProfile,
        clearProfile,
        setProfileFromLogin,
      }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
}