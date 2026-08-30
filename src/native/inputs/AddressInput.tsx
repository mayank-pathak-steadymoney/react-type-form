import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import type { FieldConfig, Locale } from "../../core/types";
import { useTypeformNative } from "../context";

export interface NativeAddressInputProps {
  field: FieldConfig;
  value: string;
  onChange: (value: string) => void;
  lang: Locale;
}

export default function AddressInput({
  value,
  onChange,
}: NativeAddressInputProps) {
  const { theme, translations } = useTypeformNative();

  const initialData = React.useMemo(() => {
    if (!value || typeof value !== "string") {
      return { flat: "", street: "", locality: "", landmark: "", city: "", pin: "", state: "" };
    }
    const lines = value.split("\n");
    const flat = lines[0]?.trim() || "";
    const street = lines[1]?.trim() || "";
    const locality = lines[2]?.trim() || "";
    const landmark = lines[3]?.trim() || "";
    const cityPin = lines[4]?.trim() || "";
    const state = lines[5]?.trim() || "";

    let city = "";
    let pin = "";
    if (cityPin.includes(" - ")) {
      const parts = cityPin.split(" - ");
      city = parts[0]?.trim() || "";
      pin = parts[1]?.trim() || "";
    } else if (cityPin.startsWith("- ")) {
      pin = cityPin.slice(2).trim();
    } else if (/^\d{6}$/.test(cityPin)) {
      pin = cityPin;
    } else if (cityPin) {
      city = cityPin;
    }

    return { flat, street, locality, landmark, city, pin, state };
  }, [value]);

  const [flat, setFlat] = useState(initialData.flat);
  const [street, setStreet] = useState(initialData.street);
  const [locality, setLocality] = useState(initialData.locality);
  const [landmark, setLandmark] = useState(initialData.landmark);
  const [city, setCity] = useState(initialData.city);
  const [pin, setPin] = useState(initialData.pin);
  const [state, setState] = useState(initialData.state);

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReadOnlyFields, setIsReadOnlyFields] = useState(false);

  useEffect(() => {
    setFlat(initialData.flat);
    setStreet(initialData.street);
    setLocality(initialData.locality);
    setLandmark(initialData.landmark);
    setCity(initialData.city);
    setPin(initialData.pin);
    setState(initialData.state);
  }, [initialData]);

  const handleFieldChange = (
    updatedFlat: string,
    updatedStreet: string,
    updatedLocality: string,
    updatedLandmark: string,
    updatedCity: string,
    updatedPin: string,
    updatedState: string
  ) => {
    const cityTrim = updatedCity.trim();
    const pinTrim = updatedPin.trim();
    let cityPin = "";
    if (cityTrim && pinTrim) {
      cityPin = `${cityTrim} - ${pinTrim}`;
    } else if (pinTrim) {
      cityPin = pinTrim;
    } else if (cityTrim) {
      cityPin = cityTrim;
    }

    const compiled = [
      updatedFlat.trim(),
      updatedStreet.trim(),
      updatedLocality.trim(),
      updatedLandmark.trim(),
      cityPin,
      updatedState.trim(),
      "INDIA",
    ].join("\n");
    onChange(compiled);
  };

  useEffect(() => {
    if (pin.length === 6) {
      setIsLoading(true);
      fetch(`https://api.postalpincode.in/pincode/${pin}`)
        .then((res) => res.json())
        .then((data) => {
          if (
            data &&
            data[0] &&
            data[0].Status === "Success" &&
            Array.isArray(data[0].PostOffice) &&
            data[0].PostOffice.length > 0
          ) {
            const offices = data[0].PostOffice;
            const names = offices.map((o: any) => o.Name).sort();
            const firstOffice = offices[0];
            const fetchedCity = firstOffice.District || "";
            const fetchedState = firstOffice.State || "";

            setSuggestions(names);
            setCity(fetchedCity);
            setState(fetchedState);
            setIsReadOnlyFields(true);

            handleFieldChange(flat, street, locality, landmark, fetchedCity, pin, fetchedState);
          } else {
            setSuggestions([]);
            setIsReadOnlyFields(false);
          }
        })
        .catch(() => {
          setSuggestions([]);
          setIsReadOnlyFields(false);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setSuggestions([]);
      setIsReadOnlyFields(false);
    }
  }, [pin]);

  const flatLabel = translations?.typeform?.flatHouseNumber || "Flat / House No / Building";
  const flatPlaceholder = translations?.typeform?.flatHousePlaceholder || "e.g. Flat 402, Sunshine Apts";
  const streetLabel = translations?.typeform?.streetRoadDetails || "Street / Road / Area";
  const streetPlaceholder = translations?.typeform?.streetRoadPlaceholder || "e.g. 12th Main Road, Sector 4";
  const pinLabel = translations?.typeform?.pinCode || "PIN Code";
  const pinPlaceholder = translations?.typeform?.pinCodePlaceholder || "6-digit PIN code";
  const localityLabel = translations?.typeform?.localityArea || "Locality / Area";
  const localityPlaceholder = translations?.typeform?.localityAreaPlaceholder || "e.g. Indiranagar";
  const selectLocalityLabel = translations?.typeform?.selectLocalitySuggestion || "Select locality suggestion";
  const landmarkLabel = translations?.typeform?.landmark || "Landmark (Optional)";
  const landmarkPlaceholder = translations?.typeform?.landmarkPlaceholder || "e.g. Near Metro Station";
  const cityLabel = translations?.typeform?.cityDistrict || "City / District";
  const cityPlaceholder = translations?.typeform?.cityDistrictPlaceholder || "City";
  const stateLabel = translations?.typeform?.state || "State";
  const statePlaceholder = translations?.typeform?.statePlaceholder || "State";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {isLoading ? (
        <View style={styles.loaderRow}>
          <ActivityIndicator size="small" color={theme.primary} />
          <Text style={[styles.loaderText, { color: theme.primaryLight }]}>
            {translations?.typeform?.fetchingPostalInfo || "Fetching postal information..."}
          </Text>
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{flatLabel}</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
          placeholder={flatPlaceholder}
          placeholderTextColor={theme.textMuted}
          value={flat}
          onChangeText={(text) => {
            setFlat(text);
            handleFieldChange(text, street, locality, landmark, city, pin, state);
          }}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{streetLabel}</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
          placeholder={streetPlaceholder}
          placeholderTextColor={theme.textMuted}
          value={street}
          onChangeText={(text) => {
            setStreet(text);
            handleFieldChange(flat, text, locality, landmark, city, pin, state);
          }}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{pinLabel}</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
          placeholder={pinPlaceholder}
          placeholderTextColor={theme.textMuted}
          keyboardType="number-pad"
          maxLength={6}
          value={pin}
          onChangeText={(text) => {
            const digits = text.replace(/\D/g, "");
            setPin(digits);
            handleFieldChange(flat, street, locality, landmark, city, digits, state);
          }}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{localityLabel}</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
          placeholder={localityPlaceholder}
          placeholderTextColor={theme.textMuted}
          value={locality}
          onChangeText={(text) => {
            setLocality(text);
            handleFieldChange(flat, street, text, landmark, city, pin, state);
          }}
        />

        {suggestions.length > 0 ? (
          <View style={styles.suggestionsContainer}>
            <Text style={[styles.suggestionHeader, { color: theme.textMuted }]}>
              {selectLocalityLabel}:
            </Text>
            <View style={styles.suggestionBadges}>
              {suggestions.map((loc) => {
                const isSelected = locality === loc;
                return (
                  <TouchableOpacity
                    key={loc}
                    style={[
                      styles.badge,
                      {
                        backgroundColor: isSelected ? `${theme.primary}20` : theme.cardBackground,
                        borderColor: isSelected ? theme.primary : theme.border,
                      },
                    ]}
                    onPress={() => {
                      setLocality(loc);
                      handleFieldChange(flat, street, loc, landmark, city, pin, state);
                    }}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        { color: isSelected ? theme.primaryLight : theme.text },
                      ]}
                    >
                      {loc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{landmarkLabel}</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }]}
          placeholder={landmarkPlaceholder}
          placeholderTextColor={theme.textMuted}
          value={landmark}
          onChangeText={(text) => {
            setLandmark(text);
            handleFieldChange(flat, street, locality, text, city, pin, state);
          }}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.fieldGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{cityLabel}</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: isReadOnlyFields ? theme.textMuted : theme.text,
                borderColor: theme.border,
                backgroundColor: theme.cardBackground,
              },
            ]}
            editable={!isReadOnlyFields}
            placeholder={cityPlaceholder}
            placeholderTextColor={theme.textMuted}
            value={city}
            onChangeText={(text) => {
              setCity(text);
              handleFieldChange(flat, street, locality, landmark, text, pin, state);
            }}
          />
        </View>

        <View style={[styles.fieldGroup, { flex: 1, marginLeft: 8 }]}>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>{stateLabel}</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: isReadOnlyFields ? theme.textMuted : theme.text,
                borderColor: theme.border,
                backgroundColor: theme.cardBackground,
              },
            ]}
            editable={!isReadOnlyFields}
            placeholder={statePlaceholder}
            placeholderTextColor={theme.textMuted}
            value={state}
            onChangeText={(text) => {
              setState(text);
              handleFieldChange(flat, street, locality, landmark, city, pin, text);
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 380,
    // maxHeight: 320,
  },
  content: {
    paddingBottom: 20,
  },
  loaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  loaderText: {
    fontSize: 12,
    fontWeight: "600",
  },
  fieldGroup: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
  },
  suggestionsContainer: {
    marginTop: 8,
  },
  suggestionHeader: {
    fontSize: 10,
    fontWeight: "600",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  suggestionBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
