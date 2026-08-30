"use client";

import React, { useState, useEffect } from "react";
import type { FieldConfig, Locale } from "../../core/types";
import { useTypeformWeb } from "../context";

export interface AddressInputProps {
  field: FieldConfig;
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  lang: Locale;
}

export default function AddressInput({
  value,
  onChange,
  onKeyDown,
}: AddressInputProps) {
  const { t } = useTypeformWeb();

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
        } catch {
          window.localStorage.removeItem(cacheKey);
        }
      }

      setIsLoading(true);
      fetch(`https://api.postalpincode.in/pincode/${pin}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data[0] && data[0].Status === "Success" && Array.isArray(data[0].PostOffice) && data[0].PostOffice.length > 0) {
            const offices = data[0].PostOffice;
            const names = offices.map((o: any) => o.Name).sort();
            const firstOffice = offices[0];
            const fetchedCity = firstOffice.District || "";
            const fetchedState = firstOffice.State || "";

            try {
              window.localStorage.setItem(cacheKey, JSON.stringify({
                suggestions: names,
                city: fetchedCity,
                state: fetchedState,
              }));
            } catch {
              // Ignore quota errors
            }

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

  return (
    <div className="relative w-full max-w-lg mx-auto bg-theme-primary/[0.02] p-6 rounded-3xl border border-theme-primary/5 space-y-4 text-left font-sans animate-slide-up-fade">
      {isLoading && (
        <div className="absolute inset-0 bg-background/75 backdrop-blur-[2px] rounded-3xl flex flex-col items-center justify-center space-y-3 z-30 pointer-events-auto select-none">
          <div className="h-8 w-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
          <span className="text-xs font-semibold text-primary-light tracking-wider animate-pulse">
            {fetchingPostalLabel}
          </span>
        </div>
      )}

      {/* Row 1: Flat/Building */}
      <div>
        <label className="block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider">
          {flatLabel}
        </label>
        <input
          type="text"
          placeholder={flatPlaceholder}
          value={flat}
          onChange={(e) => {
            setFlat(e.target.value);
            handleFieldChange(e.target.value, street, locality, landmark, city, pin, state);
          }}
          onKeyDown={onKeyDown}
          className="w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {/* Row 2: Street details */}
      <div>
        <label className="block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider">
          {streetLabel}
        </label>
        <input
          type="text"
          placeholder={streetPlaceholder}
          value={street}
          onChange={(e) => {
            setStreet(e.target.value);
            handleFieldChange(flat, e.target.value, locality, landmark, city, pin, state);
          }}
          onKeyDown={onKeyDown}
          className="w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {/* Row 3: PIN Code */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-semibold text-theme-primary/50 uppercase tracking-wider">
            {pinLabel}
          </label>
        </div>
        <input
          type="text"
          placeholder={pinPlaceholder}
          maxLength={6}
          value={pin}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "");
            setPin(digits);
            handleFieldChange(flat, street, locality, landmark, city, digits, state);
          }}
          onKeyDown={onKeyDown}
          className="w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {/* Row 4: Locality */}
      <div>
        <label className="block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider">
          {localityLabel}
        </label>
        <input
          type="text"
          placeholder={localityPlaceholder}
          value={locality}
          onChange={(e) => {
            setLocality(e.target.value);
            handleFieldChange(flat, street, e.target.value, landmark, city, pin, state);
          }}
          onKeyDown={onKeyDown}
          className="w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors"
        />

        {suggestions.length > 0 && (
          <div className="mt-2.5 space-y-1">
            <span className="text-[10px] text-theme-primary/40 block font-semibold uppercase tracking-wider">
              {selectLocalityLabel}:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pr-1">
              {suggestions.map((loc) => {
                const isSelected = locality === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setLocality(loc);
                      handleFieldChange(flat, street, loc, landmark, city, pin, state);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all focus:outline-none ${
                      isSelected
                        ? "border-primary bg-primary/15 text-primary-light shadow-[0_0_10px_rgba(var(--primary-rgb),0.3)]"
                        : "border-theme-primary/10 hover:border-primary/50 bg-theme-primary/5 hover:bg-primary/15 text-theme-primary/70 hover:text-primary-light"
                    }`}
                  >
                    {loc}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Row 5: Landmark */}
      <div>
        <label className="block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider">
          {landmarkLabel}
        </label>
        <input
          type="text"
          placeholder={landmarkPlaceholder}
          value={landmark}
          onChange={(e) => {
            setLandmark(e.target.value);
            handleFieldChange(flat, street, locality, e.target.value, city, pin, state);
          }}
          onKeyDown={onKeyDown}
          className="w-full bg-theme-primary/[0.04] border border-theme-primary/10 rounded-xl px-4 py-3 text-theme-primary text-sm focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {/* Row 6: City and State */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider">
            {cityLabel}
          </label>
          <input
            type="text"
            placeholder={cityPlaceholder}
            value={city}
            readOnly={isReadOnlyFields}
            onChange={(e) => {
              setCity(e.target.value);
              handleFieldChange(flat, street, locality, landmark, e.target.value, pin, state);
            }}
            onKeyDown={onKeyDown}
            className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${
              isReadOnlyFields
                ? "bg-theme-primary/[0.06] border-theme-primary/5 text-theme-primary/40 cursor-not-allowed font-semibold"
                : "bg-theme-primary/[0.04] border-theme-primary/10 text-theme-primary focus:border-primary"
            }`}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-theme-primary/50 mb-1 uppercase tracking-wider">
            {stateLabel}
          </label>
          <input
            type="text"
            placeholder={statePlaceholder}
            value={state}
            readOnly={isReadOnlyFields}
            onChange={(e) => {
              setState(e.target.value);
              handleFieldChange(flat, street, locality, landmark, city, pin, e.target.value);
            }}
            onKeyDown={onKeyDown}
            className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors ${
              isReadOnlyFields
                ? "bg-theme-primary/[0.06] border-theme-primary/5 text-theme-primary/40 cursor-not-allowed font-semibold"
                : "bg-theme-primary/[0.04] border-theme-primary/10 text-theme-primary focus:border-primary"
            }`}
          />
        </div>
      </div>

      {/* Row 7: Country */}
      <div>
        <label className="block text-xs font-semibold text-theme-primary/30 mb-1 uppercase tracking-wider">
          {countryLabel}
        </label>
        <input
          type="text"
          value="INDIA"
          readOnly
          className="w-full bg-theme-primary/[0.06] border border-theme-primary/5 rounded-xl px-4 py-3 text-theme-primary/40 text-sm outline-none cursor-not-allowed font-semibold tracking-wider"
        />
      </div>
    </div>
  );
}
