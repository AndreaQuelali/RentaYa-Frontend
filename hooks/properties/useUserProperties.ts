import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { UserProperty } from "@/types/property";
import { getErrorMessage } from "@/utils/errorHelpers";
import { Alert } from "react-native";
import { AxiosError } from "axios";

export const useUserProperties = () => {
  const queryClient = useQueryClient();

  const {
    data: properties = [],
    isLoading: loading,
    error: fetchError,
    refetch: fetchUserProperties,
  } = useQuery<UserProperty[], AxiosError<{ message?: string }>>({
    queryKey: ["user-properties"],
    queryFn: async () => {
      const res = await api.get("/api/properties/user/my-properties");
      return res.data.data || [];
    },
  });

  const deleteMutation = useMutation<boolean, AxiosError<{ message?: string }>, string>({
    mutationFn: async (propertyId: string) => {
      await api.delete(`/api/properties/${propertyId}`);
      return true;
    },
    onSuccess: (_, propertyId) => {
      // Optimistic update of local cache
      queryClient.setQueryData<UserProperty[]>(["user-properties"], (prev) =>
        prev ? prev.filter((p) => p.id !== propertyId) : []
      );
      queryClient.invalidateQueries({ queryKey: ["user-properties"] });
    },
    onError: (err) => {
      const message = getErrorMessage(err, "No se pudo eliminar la propiedad");
      Alert.alert("Error", message);
    },
  });

  const deleteProperty = useCallback(async (propertyId: string): Promise<boolean> => {
    try {
      await deleteMutation.mutateAsync(propertyId);
      return true;
    } catch (e) {
      console.error("Error in deleteProperty hook wrapper:", e);
      return false;
    }
  }, [deleteMutation]);

  return {
    properties,
    loading,
    error: fetchError ? getErrorMessage(fetchError, "No se pudieron cargar tus propiedades") : null,
    initialLoad: loading,
    deletingPropertyId: deleteMutation.isPending ? deleteMutation.variables : null,
    fetchUserProperties,
    deleteProperty,
  };
};
