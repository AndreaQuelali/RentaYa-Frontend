import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PropertyDetail } from "@/types/property";
import { useState } from "react";

export const usePropertyDetail = (propertyId: string) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const { data: property, isLoading: loading, error, refetch } = useQuery<PropertyDetail, Error>({
    queryKey: ["property-detail", propertyId],
    queryFn: async () => {
      const res = await api.get(`/api/properties/${propertyId}`);
      return res.data.data;
    },
    enabled: !!propertyId,
  });

  return {
    property: property || null,
    loading,
    error: error ? "No se pudieron cargar los detalles de la propiedad" : null,
    currentPhotoIndex,
    setCurrentPhotoIndex,
    refetch,
  };
};
