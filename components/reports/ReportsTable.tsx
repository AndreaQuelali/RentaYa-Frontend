import { useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ReportItem, ReportFilters } from "@/types/reports";
import { filterReports, getReportRowValues } from "@/utils/reportHelpers";

export type ReportsTableProps = {
  reports: ReportItem[];
  isLoading?: boolean;
  onExport: () => void;
  filters: ReportFilters;
};

export function ReportsTable({
  reports,
  isLoading = false,
  onExport,
  filters,
}: ReportsTableProps) {
  const filteredReports = useMemo(
    () => filterReports(reports, filters),
    [reports, filters]
  );

  if (isLoading) {
    return (
      <View className="bg-white rounded-xl p-4 shadow-sm">
        <Text className="text-gray-500 text-center py-8">
          Cargando reportes...
        </Text>
      </View>
    );
  }

  if (reports.length === 0) {
    return (
      <View className="bg-white rounded-xl shadow-sm">
        <View className="p-4 border-b border-gray-200">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-gray-900">
              Reportes de Propiedades
            </Text>
            <TouchableOpacity
              onPress={onExport}
              className="bg-primary px-4 py-2 rounded-lg flex-row items-center gap-2"
            >
              <Ionicons name="download-outline" size={16} color="white" />
              <Text className="text-white font-medium text-md">Exportar</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View className="p-8">
          <View className="items-center">
            <Ionicons name="document-text-outline" size={48} color="#9CA3AF" />
            <Text className="text-gray-500 mt-3 text-center">
              No hay reportes disponibles
            </Text>
            <Text className="text-gray-400 text-sm mt-1 text-center">
              Los reportes aparecerán aquí cuando tengas actividad en tus
              propiedades
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-xl shadow-sm">
      <View className="p-4 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-gray-900">
            Reportes de Propiedades
          </Text>
          <TouchableOpacity
            onPress={onExport}
            className="bg-primary px-4 py-2 rounded-lg flex-row items-center gap-2"
          >
            <Ionicons name="download-outline" size={16} color="white" />
            <Text className="text-white font-medium text-sm">Exportar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="min-w-full">
          <View className="flex-row bg-gray-50 p-3 border-b border-gray-200">
            <Text className="w-48 text-xs font-semibold text-gray-700">
              Propiedad
            </Text>
            <Text className="w-32 text-xs font-semibold text-gray-700">
              Tipo
            </Text>
            <Text className="w-32 text-xs font-semibold text-gray-700">
              Modalidad
            </Text>
            <Text className="w-32 text-xs font-semibold text-gray-700">
              Provincia
            </Text>
            <Text className="w-32 text-xs font-semibold text-gray-700">
              Inquilino
            </Text>
            <Text className="w-32 text-xs font-semibold text-gray-700">
              Precio Total
            </Text>
            <Text className="w-24 text-xs font-semibold text-gray-700">
              Rating
            </Text>
            <Text className="w-32 text-xs font-semibold text-gray-700">
              Fecha inicio
            </Text>
            <Text className="w-32 text-xs font-semibold text-gray-700">
              Fecha fin
            </Text>
          </View>
          {filteredReports.map((item) => {
            const row = getReportRowValues(item);

            return (
              <View
                key={item.id}
                className="flex-row p-3 border-b border-gray-100 bg-white"
              >
                <View className="w-48">
                  <Text
                    className="text-sm text-gray-900 font-medium"
                    numberOfLines={1}
                  >
                    {row.title}
                  </Text>
                </View>
                <View className="w-32 justify-center">
                  <Text className="text-sm text-gray-600">
                    {row.propertyTypeName}
                  </Text>
                </View>
                <View className="w-32 justify-center">
                  <Text className="text-sm text-gray-600">
                    {row.operationTypeName}
                  </Text>
                </View>
                <View className="w-32 justify-center">
                  <Text className="text-sm text-gray-600">{row.provinceName}</Text>
                </View>
                <View className="w-32 justify-center">
                  <Text
                    className="text-sm text-gray-900 font-medium"
                    numberOfLines={1}
                  >
                    {row.userName}
                  </Text>
                </View>
                <View className="w-32 justify-center">
                  <Text className="text-sm text-gray-900 font-semibold">
                    Bs {row.totalPrice}
                  </Text>
                </View>
                <View className="w-24 justify-center">
                  <Text className="text-sm text-gray-600">{row.rating}</Text>
                </View>
                <View className="w-32 justify-center">
                  <Text className="text-xs text-gray-600">{row.startDate}</Text>
                </View>
                <View className="w-32 justify-center">
                  <Text className="text-xs text-gray-600">{row.finishDate}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
