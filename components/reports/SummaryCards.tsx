import { View, Text, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PropertyStats } from "@/types/reports";

interface SummaryCard {
  title: string;
  value: string;
  icon: string;
  color: string;
  bgColor: string;
  textColor: string;
}

export function SummaryCards({
  stats,
  isLoading,
}: {
  stats: PropertyStats;
  isLoading?: boolean;
}) {
  if (isLoading) {
    return (
      <View className="mb-6">
        <Text className="text-gray-500 text-center py-8">
          Cargando resumen...
        </Text>
      </View>
    );
  }

  const cards: SummaryCard[] = [
    {
      title: "Total Propiedades",
      value: stats.totalProperties.toString(),
      icon: "business-outline",
      color: "bg-blue-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      title: "Propiedades en alquiler",
      value: stats.rentedCount.toString(),
      icon: "home-outline",
      color: "bg-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      title: "Propiedades en anticrético",
      value: stats.anticreticoCount.toString(),
      icon: "key-outline",
      color: "bg-purple-500",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
    {
      title: "Ingresos Estimados",
      value: `Bs ${stats.estimatedIncome.toLocaleString()}`,
      icon: "wallet-outline",
      color: "bg-emerald-500",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-600",
    },
    {
      title: "Calificación Promedio",
      value: stats.averageRating ? stats.averageRating.toFixed(1) : "N/A",
      icon: "star-outline",
      color: "bg-yellow-500",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-600",
    },
    {
      title: "Total Reseñas",
      value: stats.totalReviews.toString(),
      icon: "chatbubble-outline",
      color: "bg-indigo-500",
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-600",
    },
  ];

  return (
    <View className="mb-6">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-3 px-4">
          {cards.map((card, index) => (
            <View
              key={`card-${index}`}
              className={`${card.bgColor} rounded-xl p-4 min-w-[140px] shadow-sm`}
            >
              <View
                className={`w-10 h-10 ${card.color} rounded-lg flex items-center justify-center mb-3`}
              >
                <Ionicons name={card.icon as any} size={20} color="white" />
              </View>
              <Text className={`text-xs ${card.textColor} font-medium mb-1`}>
                {card.title}
              </Text>
              <Text className={`text-xl font-bold ${card.textColor}`}>
                {card.value}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
