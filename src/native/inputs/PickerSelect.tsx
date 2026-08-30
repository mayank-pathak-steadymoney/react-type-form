import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { OptionConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativePickerSelectProps {
  options: OptionConfig[];
  value: any;
  onChange: (value: any) => void;
  placeholder?: string;
  lang: Locale;
}

export default function PickerSelect({
  options,
  value,
  onChange,
  placeholder,
  lang,
}: NativePickerSelectProps) {
  const { theme, translations } = useTypeformNative();
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState("");

  const selectedLabel = useMemo(() => {
    const opt = options.find((o) => o.value === value);
    return opt ? getLocalizedText(opt.label, lang) : "";
  }, [options, value, lang]);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    return options.filter((opt) =>
      getLocalizedText(opt.label, lang).toLowerCase().includes(search.toLowerCase())
    );
  }, [options, search, lang]);

  const selectOptionLabel = translations?.typeform?.selectOption || "Select an option";
  const typeToSearchLabel = translations?.typeform?.typeToSearch || "Type to search...";
  const closeLabel = translations?.typeform?.close || "Close";

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.selectorButton,
          {
            borderBottomColor: theme.border,
          },
        ]}
        onPress={() => {
          setSearch("");
          setModalVisible(true);
        }}
      >
        <Text
          style={[
            styles.selectorText,
            {
              color: selectedLabel ? theme.text : theme.textMuted,
            },
          ]}
          numberOfLines={1}
        >
          {selectedLabel || placeholder || selectOptionLabel}
        </Text>
        <Text style={[styles.arrow, { color: theme.primaryLight }]}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={[styles.modalSafe, { backgroundColor: theme.background }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {placeholder || selectOptionLabel}
            </Text>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}
            >
              <Text style={[styles.closeText, { color: theme.primaryLight }]}>
                {closeLabel}
              </Text>
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.border,
              },
            ]}
          >
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder={typeToSearchLabel}
              placeholderTextColor={theme.textMuted}
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          <FlatList
            data={filteredOptions}
            keyExtractor={(item) => String(item.value)}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const isSelected = item.value === value;
              return (
                <TouchableOpacity
                  style={[
                    styles.optionItem,
                    {
                      borderBottomColor: theme.border,
                      backgroundColor: isSelected ? `${theme.primary}15` : "transparent",
                    },
                  ]}
                  onPress={() => {
                    onChange(item.value);
                    setModalVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: isSelected ? theme.primaryLight : theme.text,
                        fontWeight: isSelected ? "700" : "500",
                      },
                    ]}
                  >
                    {getLocalizedText(item.label, lang)}
                  </Text>
                  {isSelected ? (
                    <Text style={[styles.check, { color: theme.primaryLight }]}>✓</Text>
                  ) : null}
                </TouchableOpacity>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 320,
    marginVertical: 16,
  },
  selectorButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 2,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  selectorText: {
    fontSize: 22,
    fontWeight: "500",
    flex: 1,
    textAlign: "center",
  },
  arrow: {
    fontSize: 14,
    marginLeft: 8,
    opacity: 0.6,
  },
  modalSafe: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  closeButton: {
    padding: 6,
  },
  closeText: {
    fontSize: 16,
    fontWeight: "600",
  },
  searchBox: {
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    fontSize: 16,
    paddingVertical: 4,
  },
  listContent: {
    paddingBottom: 40,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionText: {
    fontSize: 16,
  },
  check: {
    fontSize: 18,
    fontWeight: "700",
  },
});
