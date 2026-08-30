"use strict";
"use client";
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
const context_1 = require("../context");
function AddressInput({ value, onChange, onKeyDown, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const initialData = react_1.default.useMemo(() => {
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
        return { flat, street, locality, landmark, city, pin, state };
    }, [value]);
    const [flat, setFlat] = (0, react_1.useState)(initialData.flat);
    const [street, setStreet] = (0, react_1.useState)(initialData.street);
    const [locality, setLocality] = (0, react_1.useState)(initialData.locality);
    const [landmark, setLandmark] = (0, react_1.useState)(initialData.landmark);
    const [city, setCity] = (0, react_1.useState)(initialData.city);
    const [pin, setPin] = (0, react_1.useState)(initialData.pin);
    const [state, setState] = (0, react_1.useState)(initialData.state);
    const [suggestions, setSuggestions] = (0, react_1.useState)([]);
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const [isReadOnlyFields, setIsReadOnlyFields] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        setFlat(initialData.flat);
        setStreet(initialData.street);
        setLocality(initialData.locality);
        setLandmark(initialData.landmark);
        setCity(initialData.city);
        setPin(initialData.pin);
        setState(initialData.state);
    }, [initialData]);
    const handleFieldChange = (updatedFlat, updatedStreet, updatedLocality, updatedLandmark, updatedCity, updatedPin, updatedState) => {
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
            "INDIA",
        ].join("\n");
        onChange(compiled);
    };
    (0, react_1.useEffect)(() => {
        if (pin.length === 6) {
            const cacheKey = `pincode_cache_${pin}`;
            const cached = typeof window !== "undefined" ? window.localStorage.getItem(cacheKey) : null;
            if (cached) {
                try {
                    const { suggestions: cachedSuggestions, city: cachedCity, state: cachedState } = JSON.parse(cached);
                    setSuggestions(cachedSuggestions);
                    setCity(cachedCity);
                    setState(cachedState);
                    setIsReadOnlyFields(true);
                    handleFieldChange(flat, street, locality, landmark, cachedCity, pin, cachedState);
                    return;
                }
                catch {
                    window.localStorage.removeItem(cacheKey);
                }
            }
            setIsLoading(true);
            fetch(`https://api.postalpincode.in/pincode/${pin}`)
                .then((res) => res.json())
                .then((data) => {
                if (data && data[0] && data[0].Status === "Success" && Array.isArray(data[0].PostOffice) && data[0].PostOffice.length > 0) {
                    const offices = data[0].PostOffice;
                    const names = offices.map((o) => o.Name).sort();
                    const firstOffice = offices[0];
                    const fetchedCity = firstOffice.District || "";
                    const fetchedState = firstOffice.State || "";
                    try {
                        window.localStorage.setItem(cacheKey, JSON.stringify({
                            suggestions: names,
                            city: fetchedCity,
                            state: fetchedState,
                        }));
                    }
                    catch {
                        // Ignore quota errors
                    }
                    setSuggestions(names);
                    setCity(fetchedCity);
                    setState(fetchedState);
                    setIsReadOnlyFields(true);
                    handleFieldChange(flat, street, locality, landmark, fetchedCity, pin, fetchedState);
                }
                else {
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
        }
        else {
            setSuggestions([]);
            setIsReadOnlyFields(false);
        }
    }, [pin]);
    const fetchingPostalLabel = t?.typeform?.fetchingPostalInfo || "Fetching postal information...";
    const flatLabel = t?.typeform?.flatHouseNumber || "Flat / House No / Building";
    const flatPlaceholder = t?.typeform?.flatHousePlaceholder || "e.g. Flat 402, Sunshine Apts";
    const streetLabel = t?.typeform?.streetRoadDetails || "Street / Road / Area";
    const streetPlaceholder = t?.typeform?.streetRoadPlaceholder || "e.g. 12th Main Road, Sector 4";
    const pinLabel = t?.typeform?.pinCode || "PIN Code";
    const pinPlaceholder = t?.typeform?.pinCodePlaceholder || "6-digit PIN code";
    const localityLabel = t?.typeform?.localityArea || "Locality / Area";
    const localityPlaceholder = t?.typeform?.localityAreaPlaceholder || "e.g. Indiranagar";
    const selectLocalityLabel = t?.typeform?.selectLocalitySuggestion || "Select locality suggestion";
    const landmarkLabel = t?.typeform?.landmark || "Landmark (Optional)";
    const landmarkPlaceholder = t?.typeform?.landmarkPlaceholder || "e.g. Near Metro Station";
    const cityLabel = t?.typeform?.cityDistrict || "City / District";
    const cityPlaceholder = t?.typeform?.cityDistrictPlaceholder || "City";
    const stateLabel = t?.typeform?.state || "State";
    const statePlaceholder = t?.typeform?.statePlaceholder || "State";
    const countryLabel = t?.typeform?.country || "Country";
    return ((0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-lg mx-auto bg-theme-primary/[0.02] p-6 rounded-3xl border border-theme-primary/5 space-y-4 text-left font-sans animate-slide-up-fade", children: [isLoading && ((0, jsx_runtime_1.jsxs)("div", { className: "absolute inset-0 bg-background/75 backdrop-blur-[2px] rounded-3xl flex flex-col items-center justify-center space-y-3 z-30 pointer-events-auto select-none", children: [(0, jsx_runtime_1.jsx)("div", { className: "h-8 w-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin" }), (0, jsx_runtime_1.jsx)("span", { className: "text-xs font-semibold text-primary-light tracking-wider animate-pulse", children: fetchingPostalLabel })] })), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider", children: flatLabel }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: flatPlaceholder, value: flat, onChange: (e) => {
                            setFlat(e.target.value);
                            handleFieldChange(e.target.value, street, locality, landmark, city, pin, state);
                        }, onKeyDown: onKeyDown, className: "w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider", children: streetLabel }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: streetPlaceholder, value: street, onChange: (e) => {
                            setStreet(e.target.value);
                            handleFieldChange(flat, e.target.value, locality, landmark, city, pin, state);
                        }, onKeyDown: onKeyDown, className: "w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-between mb-1", children: (0, jsx_runtime_1.jsx)("label", { className: "block text-xs font-semibold text-theme-primary/50 uppercase tracking-wider", children: pinLabel }) }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: pinPlaceholder, maxLength: 6, value: pin, onChange: (e) => {
                            const digits = e.target.value.replace(/\D/g, "");
                            setPin(digits);
                            handleFieldChange(flat, street, locality, landmark, city, digits, state);
                        }, onKeyDown: onKeyDown, className: "w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider", children: localityLabel }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: localityPlaceholder, value: locality, onChange: (e) => {
                            setLocality(e.target.value);
                            handleFieldChange(flat, street, e.target.value, landmark, city, pin, state);
                        }, onKeyDown: onKeyDown, className: "w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors" }), suggestions.length > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "mt-2.5 space-y-1", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[10px] text-theme-primary/40 block font-semibold uppercase tracking-wider", children: [selectLocalityLabel, ":"] }), (0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pr-1", children: suggestions.map((loc) => {
                                    const isSelected = locality === loc;
                                    return ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => {
                                            setLocality(loc);
                                            handleFieldChange(flat, street, loc, landmark, city, pin, state);
                                        }, className: `px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all focus:outline-none ${isSelected
                                            ? "border-primary bg-primary/15 text-primary-light shadow-[0_0_10px_rgba(var(--primary-rgb),0.3)]"
                                            : "border-theme-primary/10 hover:border-primary/50 bg-theme-primary/5 hover:bg-primary/15 text-theme-primary/70 hover:text-primary-light"}`, children: loc }, loc));
                                }) })] }))] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider", children: landmarkLabel }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: landmarkPlaceholder, value: landmark, onChange: (e) => {
                            setLandmark(e.target.value);
                            handleFieldChange(flat, street, locality, e.target.value, city, pin, state);
                        }, onKeyDown: onKeyDown, className: "w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider", children: cityLabel }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: cityPlaceholder, value: city, readOnly: isReadOnlyFields, onChange: (e) => {
                                    setCity(e.target.value);
                                    handleFieldChange(flat, street, locality, landmark, e.target.value, pin, state);
                                }, onKeyDown: onKeyDown, className: `w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${isReadOnlyFields
                                    ? "bg-theme-primary/[0.06] border-theme-primary/5 text-theme-primary/40 cursor-not-allowed font-semibold"
                                    : "bg-theme-primary/[0.04] border-theme-primary/10 text-theme-primary focus:border-primary"}` })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider", children: stateLabel }), (0, jsx_runtime_1.jsx)("input", { type: "text", placeholder: statePlaceholder, value: state, readOnly: isReadOnlyFields, onChange: (e) => {
                                    setState(e.target.value);
                                    handleFieldChange(flat, street, locality, landmark, city, pin, e.target.value);
                                }, onKeyDown: onKeyDown, className: `w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${isReadOnlyFields
                                    ? "bg-theme-primary/[0.06] border-theme-primary/5 text-theme-primary/40 cursor-not-allowed font-semibold"
                                    : "bg-theme-primary/[0.04] border-theme-primary/10 text-theme-primary focus:border-primary"}` })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "block text-xs font-semibold text-theme-primary/30 mb-1 uppercase tracking-wider", children: countryLabel }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: "INDIA", readOnly: true, className: "w-full bg-theme-primary/[0.06] border border-theme-primary/5 rounded-xl px-4 py-3 text-theme-primary/40 text-sm outline-none cursor-not-allowed font-semibold tracking-wider" })] })] }));
}
//# sourceMappingURL=AddressInput.js.map