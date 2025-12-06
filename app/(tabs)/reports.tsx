import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { api } from "@/lib/api";
import Logo from "@/assets/logo";
import {
  usePropertyTypes,
  useOperationTypes,
  useProvinces,
} from "@/hooks/properties/use-catalogs";
import {
  SummaryCards,
  ReportsTable,
  ReportsFilterModal,
} from "@/components/reports";
import { promptReportExport } from "@/utils/reportExport";
import {
  PropertyStats,
  ReportItem,
  ReportFilters,
  ReportFilterKey,
} from "@/types/reports";

export default function ReportsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [isRefreshingOnFocus, setIsRefreshingOnFocus] = useState(false);
  const [filters, setFilters] = useState<ReportFilters>({
    propertyType: [],
    operationType: [],
    province: [],
  });
  const [propertyTypeModalVisible, setPropertyTypeModalVisible] =
    useState(false);
  const [operationTypeModalVisible, setOperationTypeModalVisible] =
    useState(false);
  const [provinceModalVisible, setProvinceModalVisible] = useState(false);

  const { data: propertyTypes } = usePropertyTypes();
  const { data: operationTypes } = useOperationTypes();
  const { data: provinces } = useProvinces();

  const {
    data: statsData,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ["property-stats"],
    queryFn: async () => {
      const response = await api.get("/api/users/properties/stats");
      return response.data;
    },
  });

  const {
    data: reportsData,
    isLoading: reportsLoading,
    refetch: refetchReports,
  } = useQuery({
    queryKey: ["property-reports"],
    queryFn: async () => {
      try {
        const response = await api.get("/api/users/properties/reports");
        return response.data;
      } catch {
        const response = await api.get("/api/reports");
        return response.data;
      }
    },
  });

  useFocusEffect(
    React.useCallback(() => {
      setIsRefreshingOnFocus(true);
      const loadData = async () => {
        await Promise.all([refetchStats(), refetchReports()]);
        setIsRefreshingOnFocus(false);
      };
      loadData();
    }, [refetchStats, refetchReports])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchReports()]);
    setRefreshing(false);
  };

  const handleFilterChange = (
    filter: ReportFilterKey,
    value: string | null
  ) => {
    setFilters((prev) => {
      if (value === null) {
        return { ...prev, [filter]: [] };
      }

      const currentValues = prev[filter];
      const isSelected = currentValues.includes(value);

      return {
        ...prev,
        [filter]: isSelected
          ? currentValues.filter((v) => v !== value)
          : [...currentValues, value],
      };
    });
  };

  const stats: PropertyStats = statsData?.data || {
    totalProperties: 0,
    availableCount: 0,
    rentedCount: 0,
    anticreticoCount: 0,
    estimatedIncome: 0,
    averageRating: null,
    totalReviews: 0,
  };

  const reports: ReportItem[] = Array.isArray(reportsData?.data)
    ? reportsData.data
    : [];

  const isLoading = statsLoading || reportsLoading || isRefreshingOnFocus;

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={["#D65E48"]}
        />
      }
    >
      <View className="bg-primary pt-12 pb-3 px-4 flex-row items-center gap-2">
        <Logo size={20} />
        <Text className="text-white font-semibold text-lg">RentaYa</Text>
      </View>

      <View className="p-4">
        <Text className="text-2xl font-bold text-gray-900 mb-2">Reportes</Text>

        {isLoading && (
          <View className="mt-10 items-center justify-center">
            <ActivityIndicator size="large" color="#D65E48" />
            <Text className="text-gray-500 mt-2">Cargando reportes...</Text>
          </View>
        )}

        {!isLoading && (
          <>
            <SummaryCards stats={stats} isLoading={statsLoading} />

            <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
              <Text className="text-md font-semibold text-gray-700 mb-3">
                Filtrar por:
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <Pressable
                  onPress={() => setPropertyTypeModalVisible(true)}
                  className={`px-4 py-2 rounded-lg border ${
                    filters.propertyType.length > 0
                      ? "bg-primary border-primary"
                      : "bg-white border-gray-300"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      filters.propertyType.length > 0
                        ? "text-white"
                        : "text-gray-700"
                    }`}
                  >
                    {filters.propertyType.length > 0
                      ? `Tipo (${filters.propertyType.length})`
                      : "Tipo de propiedad"}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setOperationTypeModalVisible(true)}
                  className={`px-4 py-2 rounded-lg border ${
                    filters.operationType.length > 0
                      ? "bg-primary border-primary"
                      : "bg-white border-gray-300"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      filters.operationType.length > 0
                        ? "text-white"
                        : "text-gray-700"
                    }`}
                  >
                    {filters.operationType.length > 0
                      ? `Modalidad (${filters.operationType.length})`
                      : "Modalidad"}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setProvinceModalVisible(true)}
                  className={`px-4 py-2 rounded-lg border ${
                    filters.province.length > 0
                      ? "bg-primary border-primary"
                      : "bg-white border-gray-300"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      filters.province.length > 0
                        ? "text-white"
                        : "text-gray-700"
                    }`}
                  >
                    {filters.province.length > 0
                      ? `Provincia (${filters.province.length})`
                      : "Provincia"}
                  </Text>
                </Pressable>
              </View>
            </View>

            <ReportsFilterModal
              visible={propertyTypeModalVisible}
              title="Tipo de propiedad"
              selectedValues={filters.propertyType}
              onSelect={(value) => handleFilterChange("propertyType", value)}
              onClose={() => setPropertyTypeModalVisible(false)}
              options={[
                { label: "Todos", value: null },
                ...(propertyTypes?.map((pt) => ({
                  label: pt.name,
                  value: pt.name as string,
                })) || []),
              ]}
            />

            <ReportsFilterModal
              visible={operationTypeModalVisible}
              title="Modalidad"
              selectedValues={filters.operationType}
              onSelect={(value) => handleFilterChange("operationType", value)}
              onClose={() => setOperationTypeModalVisible(false)}
              options={[
                { label: "Todas", value: null },
                ...(operationTypes?.map((ot) => ({
                  label: ot.name,
                  value: ot.name as string,
                })) || []),
              ]}
            />

            <ReportsFilterModal
              visible={provinceModalVisible}
              title="Provincia"
              selectedValues={filters.province}
              onSelect={(value) => handleFilterChange("province", value)}
              onClose={() => setProvinceModalVisible(false)}
              options={[
                { label: "Todas", value: null },
                ...(provinces?.map((p) => ({
                  label: p.name,
                  value: p.name as string,
                })) || []),
              ]}
            />

            <ReportsTable
              reports={reports}
              isLoading={reportsLoading}
              onExport={() => promptReportExport(reports)}
              filters={filters}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}
