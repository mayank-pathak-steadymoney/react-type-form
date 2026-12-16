import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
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
  const { theme, translations, postalLookup, addressCountry } = useTypeformNative();

  const initialData = React.useMemo(() => {
    if (!value || typeof value !== "string") {
      return {
        flat: "",
        street: "",
        locality: "",
        landmark: "",
        city: "",
        pin: "",
        state: "",
        country: addressCountry ?? "",
      };
    }
    const lines = value.split("\n");
    const flat = lines[0]?.trim() || "";
    const street = lines[1]?.trim() || "";
    const locality = lines[2]?.trim() || "";
    const landmark = lines[3]?.trim() || "";
    const cityPin = lines[4]?.trim() || "";
    const state = lines[5]?.trim() || "";
    const country = lines[6]?.trim() || addressCountry || "";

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

    return { flat, street, locality, landmark, city, pin, state, country };
  }, [value, addressCountry]);

  const [flat, setFlat] = useState(initialData.flat);
  const [street, setStreet] = useState(initialData.street);
  const [locality, setLocality] = useState(initialData.locality);
  const [landmark, setLandmark] = useState(initialData.landmark);
  const [city, setCity] = useState(initialData.city);
  const [pin, setPin] = useState(initialData.pin);
  const [state, setState] = useState(initialData.state);
  const [country, setCountry] = useState(initialData.country);

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReadOnlyFields, setIsReadOnlyFields] = useState(false);
  const lastEmittedRef = useRef<string | null>(null);
  const latestFieldsRef = useRef({
    flat: initialData.flat,
    street: initialData.street,
    locality: initialData.locality,
    landmark: initialData.landmark,
    city: initialData.city,
    pin: initialData.pin,
    state: initialData.state,
    country: initialData.country,
  });

  latestFieldsRef.current = {
    flat,
    street,
    locality,
    landmark,
    city,
    pin,
    state,
    country,
  };

  useEffect(() => {
    if (value === lastEmittedRef.current) return;
    lastEmittedRef.current = null;
    setFlat(initialData.flat);
    setStreet(initialData.street);
    setLocality(initialData.locality);
    setLandmark(initialData.landmark);
    setCity(initialData.city);
    setPin(initialData.pin);
    setState(initialData.state);
    setCountry(initialData.country);
    latestFieldsRef.current = { ...initialData };
  }, [value, initialData]);

  const handleFieldChange = (
    updatedFlat: string,
    updatedStreet: string,
    updatedLocality: string,
    updatedLandmark: string,
    updatedCity: string,
    updatedPin: string,
    updatedState: string,
    updatedCountry: string = latestFieldsRef.current.country
  ) => {
    latestFieldsRef.current = {
      flat: updatedFlat,
      street: updatedStreet,
      locality: updatedLocality,
      landmark: updatedLandmark,
      city: updatedCity,
      pin: updatedPin,
      state: updatedState,
      country: updatedCountry,
    };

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
      (addressCountry ?? updatedCountry).trim(),
    ].join("\n");
    lastEmittedRef.current = compiled;
    onChange(compiled);
  };

  useEffect(() => {
    if (!postalLookup || pin.length !== 6) {
      setSuggestions([]);
      setIsReadOnlyFields(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    postalLookup(pin)
      .then((res) => {
        if (cancelled) return;
        if (res) {
          setSuggestions(res.suggestions);
          setCity(res.city);
          setState(res.state);
          setIsReadOnlyFields(true);
          const latest = latestFieldsRef.current;
          handleFieldChange(
            latest.flat,
            latest.street,
            latest.locality,
            latest.landmark,
            res.city,
            pin,
            res.state,
            latest.country
          );
        } else {
          setSuggestions([]);
          setIsReadOnlyFields(false);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setSuggestions([]);
        setIsReadOnlyFields(false);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pin, postalLookup]);

  const flatLabel = translations.flatHouseNumber;
  const flatPlaceholder = translations.flatHousePlaceholder;
  const streetLabel = translations.streetRoadDetails;
  const streetPlaceholder = translations.streetRoadPlaceholder;
  const pinLabel = translations.pinCode;
  const pinPlaceholder = translations.pinCodePlaceholder;
  const localityLabel = translations.localityArea;
  const localityPlaceholder = translations.localityAreaPlaceholder;
  const selectLocalityLabel = translations.selectLocalitySuggestion;
  const landmarkLabel = translations.landmark;
  const landmarkPlaceholder = translations.landmarkPlaceholder;
  const cityLabel = translations.cityDistrict;
  const cityPlaceholder = translations.cityDistrictPlaceholder;
  const stateLabel = translations.state;
  const statePlaceholder = translations.statePlaceholder;

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loaderRow}>
          <ActivityIndicator size="small" color={theme.primary} />
          <Text style={[styles.loaderText, { color: theme.primaryLight }]}>
            {translations.fetchingPostalInfo}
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

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
          {translations.country}
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              color: addressCountry ? theme.textMuted : theme.text,
              borderColor: theme.border,
              backgroundColor: theme.cardBackground,
            },
          ]}
          editable={!addressCountry}
          placeholder={translations.countryPlaceholder}
          placeholderTextColor={theme.textMuted}
          value={addressCountry ?? country}
          onChangeText={(text) => {
            setCountry(text);
            handleFieldChange(flat, street, locality, landmark, city, pin, state, text);
          }}
        />
      </View>
    </View>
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
