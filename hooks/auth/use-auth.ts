import { useMutation } from "@tanstack/react-query";
import { api, setLogoutInProgress } from "@/lib/api";
import { storage } from "@/lib/storage";
import { Alert } from "react-native";
import { useEffect, useCallback, useRef, useContext } from "react";
import { useRouter } from "expo-router";
import { UserProfileContext } from "@/context/UserProfileContext";
import { AxiosError } from "axios";
import { useAuthStore } from "./useAuthStore";

export type User = {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role?: string;
  statusVerification?: string;
  profilePhoto?: string | null;
};

export type AuthResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

export type BackendResponse = {
  success: boolean;
  data: AuthResponse;
  message: string;
  timestamp: string;
};

export function useAuth() {
  const router = useRouter();
  const profileContext = useContext(UserProfileContext);
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const setUser = useAuthStore((state) => state.setUser);
  const setIsLoading = useAuthStore((state) => state.setIsLoading);
  
  const initCheckRef = useRef(false);
  const logoutInProgressRef = useRef(false);

  useEffect(() => {
    if (initCheckRef.current) return;
    initCheckRef.current = true;

    const initialize = async () => {
      try {
        await storage.checkAndClearCorruptedStorage();

        const isValid = await storage.validateSession();

        if (isValid) {
          const userData = await storage.getUser();
          if (userData) {
            setUser(userData as User);
          } else {
            setUser(null);
          }
        } else {
          await storage.clear();
          setUser(null);
        }
      } catch (error) {
        console.error("Error durante inicialización:", error);
        try {
          await storage.clear();
        } catch (clearError) {
          console.error("Error al limpiar storage:", clearError);
        }
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, [setUser, setIsLoading]);

  useEffect(() => {
    if (!user || isLoading) return;

    const checkSession = async () => {
      try {
        const isValid = await storage.validateSession();
        if (!isValid) {
          console.warn("Sesión invalidada detectada");
          try {
            await storage.clear();
          } catch (clearError) {
            console.error("Error al limpiar storage:", clearError);
          }
          setUser(null);
        }
      } catch (error) {
        console.error("Error verificando sesión:", error);
        try {
          await storage.clear();
        } catch (clearError) {
          console.error("Error al limpiar storage:", clearError);
        }
        setUser(null);
      }
    };

    const interval = setInterval(checkSession, 30000);
    return () => clearInterval(interval);
  }, [user, isLoading, setUser]);

  const loginMutation = useMutation<BackendResponse, AxiosError<{ message?: string }>, { email: string; password: string }>({
    mutationFn: async (credentials) => {
      setLogoutInProgress(false);
      const response = await api.post("/api/auth/login", credentials);
      return response.data as BackendResponse;
    },
    onSuccess: async (response) => {
      const { accessToken, refreshToken, user: userData } = response.data;

      await storage.setToken(accessToken);
      if (refreshToken) {
        await storage.setRefreshToken(refreshToken);
      }
      await storage.setUser(userData);

      api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
      
      setUser(userData);
      
      if (profileContext?.setProfileFromLogin) {
        profileContext.setProfileFromLogin(userData);
      }
      
      setTimeout(() => {
        if (userData?.role === "arrendador") {
          router.replace("/(tabs)/properties");
        } else {
          router.replace("/(tabs)");
        }
      }, 100);
    },
    onError: (error) => {
      console.error("Login error:", error);
      const message = error.response?.data?.message || error.message || "Error al iniciar sesión";
      Alert.alert("Error de inicio de sesión", message);
    },
  });

  const googleLoginMutation = useMutation<BackendResponse, AxiosError<{ message?: string }>, { token: string; role: "rentante" | "arrendador" }>({
    mutationFn: async (payload) => {
      setLogoutInProgress(false);
      const response = await api.post("/api/auth/google", {
        token: payload.token,
        role: payload.role,
      });
      return response.data as BackendResponse;
    },
    onSuccess: async (response) => {
      const { accessToken, refreshToken, user: userData } = response.data;

      await storage.setToken(accessToken);
      if (refreshToken) {
        await storage.setRefreshToken(refreshToken);
      }
      await storage.setUser(userData);

      api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;      
      setUser(userData);
      if (profileContext?.setProfileFromLogin) {
        profileContext.setProfileFromLogin(userData);
      }
      
      setTimeout(() => {
        if (userData?.role === "arrendador") {
          router.replace("/(tabs)/properties");
        } else {
          router.replace("/(tabs)");
        }
      }, 100);
    },
    onError: (error) => {
      console.error("Google login error:", error);
      const message = error.response?.data?.message || error.message || "Error al iniciar sesión con Google";
      Alert.alert("Error de inicio de sesión", message);
    },
  });

  const updateUser = useCallback(async (updatedData: Partial<User>) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    await storage.setUser(updatedUser);
  }, [user, setUser]);

  const logout = useCallback(async () => {
    if (logoutInProgressRef.current) return;
    
    logoutInProgressRef.current = true;
    setLogoutInProgress(true);

    try {
      setUser(null);
      
      if (profileContext?.clearProfile) {
        profileContext.clearProfile();
      }
      
      await storage.clear();
      
      delete api.defaults.headers.common["Authorization"];      
      router.replace("/(auth)/signin-options");
    } catch (error) {
      console.error("Error en logout:", error);
      setUser(null);
    } finally {
      logoutInProgressRef.current = false;
      setTimeout(() => {
        setLogoutInProgress(false);
      }, 150);
    }
  }, [router, profileContext, setUser]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,

    loginMutation,
    googleLoginMutation,
    login: loginMutation,
    googleLogin: googleLoginMutation,

    logout,
    updateUser,
  };
}
