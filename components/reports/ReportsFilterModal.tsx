import { View, Text, ScrollView, Pressable, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ReportsFilterModalProps {
  visible: boolean;
  title: string;
  options: { label: string; value: string | null }[];
  selectedValues: string[];
  onSelect: (value: string | null) => void;
  onClose: () => void;
}

export function ReportsFilterModal({
  visible,
  title,
  options,
  selectedValues,
  onSelect,
  onClose,
}: ReportsFilterModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/40 justify-end">
        <Pressable className="flex-1" onPress={onClose} />
        <View className="bg-white rounded-t-3xl p-4 max-h-[60%]">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-semibold text-gray-900">{title}</Text>
            <Pressable onPress={onClose} className="px-2 py-1">
              <Text className="text-primary font-medium">Cerrar</Text>
            </Pressable>
          </View>
          <ScrollView>
            {options.map((opt) => {
              const isSelected =
                opt.value !== null && selectedValues.includes(opt.value);
              return (
                <Pressable
                  key={opt.label}
                  onPress={() => {
                    onSelect(opt.value);
                    if (opt.value === null) {
                      onClose();
                    }
                  }}
                  className={`flex-row items-center justify-between px-3 py-3 rounded-xl mb-2 ${
                    isSelected ? "bg-primary/10" : "bg-gray-50"
                  }`}
                >
                  <Text
                    className={`text-base ${
                      isSelected
                        ? "text-primary font-semibold"
                        : "text-gray-800"
                    }`}
                  >
                    {opt.label}
                  </Text>
                  {isSelected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#D65E48"
                    />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
