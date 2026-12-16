"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = AddressInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const react_native_1 = require("react-native");
const context_1 = require("../context");
function AddressInput({ value, onChange, }) {
    const { theme, translations, postalLookup, addressCountry } = (0, context_1.useTypeformNative)();
    const initialData = react_1.default.useMemo(() => {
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
        }
        else if (cityPin.startsWith("- ")) {
            pin = cityPin.slice(2).trim();
        }
        else if (/^\d{6}$/.test(cityPin)) {
            pin = cityPin;
        }
        else if (cityPin) {
            city = cityPin;
        }
        return { flat, street, locality, landmark, city, pin, state, country };
    }, [value, addressCountry]);
    const [flat, setFlat] = (0, react_1.useState)(initialData.flat);
    const [street, setStreet] = (0, react_1.useState)(initialData.street);
    const [locality, setLocality] = (0, react_1.useState)(initialData.locality);
    const [landmark, setLandmark] = (0, react_1.useState)(initialData.landmark);
    const [city, setCity] = (0, react_1.useState)(initialData.city);
    const [pin, setPin] = (0, react_1.useState)(initialData.pin);
    const [state, setState] = (0, react_1.useState)(initialData.state);
    const [country, setCountry] = (0, react_1.useState)(initialData.country);
    const [suggestions, setSuggestions] = (0, react_1.useState)([]);
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const [isReadOnlyFields, setIsReadOnlyFields] = (0, react_1.useState)(false);
    const lastEmittedRef = (0, react_1.useRef)(null);
    const latestFieldsRef = (0, react_1.useRef)({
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
    (0, react_1.useEffect)(() => {
        if (value === lastEmittedRef.current)
            return;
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
    const handleFieldChange = (updatedFlat, updatedStreet, updatedLocality, updatedLandmark, updatedCity, updatedPin, updatedState, updatedCountry = latestFieldsRef.current.country) => {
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
        }
        else if (pinTrim) {
            cityPin = pinTrim;
        }
        else if (cityTrim) {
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
    (0, react_1.useEffect)(() => {
        if (!postalLookup || pin.length !== 6) {
            setSuggestions([]);
            setIsReadOnlyFields(false);
            return;
        }
        let cancelled = false;
        setIsLoading(true);
        postalLookup(pin)
            .then((res) => {
            if (cancelled)
                return;
            if (res) {
                setSuggestions(res.suggestions);
                setCity(res.city);
                setState(res.state);
                setIsReadOnlyFields(true);
                const latest = latestFieldsRef.current;
                handleFieldChange(latest.flat, latest.street, latest.locality, latest.landmark, res.city, pin, res.state, latest.country);
            }
            else {
                setSuggestions([]);
                setIsReadOnlyFields(false);
            }
        })
            .catch(() => {
            if (cancelled)
                return;
            setSuggestions([]);
            setIsReadOnlyFields(false);
        })
            .finally(() => {
            if (!cancelled)
                setIsLoading(false);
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
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [isLoading ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.loaderRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { size: "small", color: theme.primary }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.loaderText, { color: theme.primaryLight }], children: translations.fetchingPostalInfo })] })) : null, (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.textSecondary }], children: flatLabel }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }], placeholder: flatPlaceholder, placeholderTextColor: theme.textMuted, value: flat, onChangeText: (text) => {
                            setFlat(text);
                            handleFieldChange(text, street, locality, landmark, city, pin, state);
                        } })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.textSecondary }], children: streetLabel }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }], placeholder: streetPlaceholder, placeholderTextColor: theme.textMuted, value: street, onChangeText: (text) => {
                            setStreet(text);
                            handleFieldChange(flat, text, locality, landmark, city, pin, state);
                        } })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.textSecondary }], children: pinLabel }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }], placeholder: pinPlaceholder, placeholderTextColor: theme.textMuted, keyboardType: "number-pad", maxLength: 6, value: pin, onChangeText: (text) => {
                            const digits = text.replace(/\D/g, "");
                            setPin(digits);
                            handleFieldChange(flat, street, locality, landmark, city, digits, state);
                        } })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.textSecondary }], children: localityLabel }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }], placeholder: localityPlaceholder, placeholderTextColor: theme.textMuted, value: locality, onChangeText: (text) => {
                            setLocality(text);
                            handleFieldChange(flat, street, text, landmark, city, pin, state);
                        } }), suggestions.length > 0 ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.suggestionsContainer, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.suggestionHeader, { color: theme.textMuted }], children: [selectLocalityLabel, ":"] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.suggestionBadges, children: suggestions.map((loc) => {
                                    const isSelected = locality === loc;
                                    return ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                                            styles.badge,
                                            {
                                                backgroundColor: isSelected ? `${theme.primary}20` : theme.cardBackground,
                                                borderColor: isSelected ? theme.primary : theme.border,
                                            },
                                        ], onPress: () => {
                                            setLocality(loc);
                                            handleFieldChange(flat, street, loc, landmark, city, pin, state);
                                        }, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                styles.badgeText,
                                                { color: isSelected ? theme.primaryLight : theme.text },
                                            ], children: loc }) }, loc));
                                }) })] })) : null] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.textSecondary }], children: landmarkLabel }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardBackground }], placeholder: landmarkPlaceholder, placeholderTextColor: theme.textMuted, value: landmark, onChangeText: (text) => {
                            setLandmark(text);
                            handleFieldChange(flat, street, locality, text, city, pin, state);
                        } })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.row, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.fieldGroup, { flex: 1, marginRight: 8 }], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.textSecondary }], children: cityLabel }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                    styles.input,
                                    {
                                        color: isReadOnlyFields ? theme.textMuted : theme.text,
                                        borderColor: theme.border,
                                        backgroundColor: theme.cardBackground,
                                    },
                                ], editable: !isReadOnlyFields, placeholder: cityPlaceholder, placeholderTextColor: theme.textMuted, value: city, onChangeText: (text) => {
                                    setCity(text);
                                    handleFieldChange(flat, street, locality, landmark, text, pin, state);
                                } })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.fieldGroup, { flex: 1, marginLeft: 8 }], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.textSecondary }], children: stateLabel }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                                    styles.input,
                                    {
                                        color: isReadOnlyFields ? theme.textMuted : theme.text,
                                        borderColor: theme.border,
                                        backgroundColor: theme.cardBackground,
                                    },
                                ], editable: !isReadOnlyFields, placeholder: statePlaceholder, placeholderTextColor: theme.textMuted, value: state, onChangeText: (text) => {
                                    setState(text);
                                    handleFieldChange(flat, street, locality, landmark, city, pin, text);
                                } })] })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.fieldGroup, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.fieldLabel, { color: theme.textSecondary }], children: translations.country }), (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                            styles.input,
                            {
                                color: addressCountry ? theme.textMuted : theme.text,
                                borderColor: theme.border,
                                backgroundColor: theme.cardBackground,
                            },
                        ], editable: !addressCountry, placeholder: translations.countryPlaceholder, placeholderTextColor: theme.textMuted, value: addressCountry ?? country, onChangeText: (text) => {
                            setCountry(text);
                            handleFieldChange(flat, street, locality, landmark, city, pin, state, text);
                        } })] })] }));
}
const styles = react_native_1.StyleSheet.create({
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
//# sourceMappingURL=AddressInput.js.map