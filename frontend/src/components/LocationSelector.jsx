import { useState, useEffect, useCallback } from "react";
import { Loader2 } from "lucide-react";

export default function LocationSelector({
  countryValue = "",
  stateValue = "",
  cityValue = "",
  onCountryChange,
  onStateChange,
  onCityChange,
  disabled = false,
  placeholder = "Select...",
  showLabels = true,
}) {
  // Location data state
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load country-state-city library only once
  useEffect(() => {
    const loadLocationData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const { Country } = await import('country-state-city');
        
        // Load countries
        const countryList = Country.getAllCountries().map(c => ({
          value: c.isoCode,
          label: c.name
        }));
        
        setCountries(countryList);
      } catch (err) {
        console.error('Failed to load location data:', err);
        setError('Failed to load location data');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadLocationData();
  }, []);

  // Load states when country changes
  useEffect(() => {
    if (!countryValue) {
      setStates([]);
      return;
    }

    const loadStates = async () => {
      try {
        const { State } = await import('country-state-city');
        const stateList = State.getStatesOfCountry(countryValue).map(s => ({
          value: s.isoCode,
          label: s.name
        }));
        setStates(stateList);
        
        // Clear state selection if not in new list
        if (stateValue && !stateList.find(s => s.value === stateValue)) {
          onStateChange?.("", "");
        }
      } catch (err) {
        console.error('Failed to load states:', err);
        setStates([]);
      }
    };
    
    loadStates();
  }, [countryValue]);

  // Load cities when state changes
  useEffect(() => {
    if (!countryValue || !stateValue) {
      setCities([]);
      return;
    }

    const loadCities = async () => {
      try {
        const { City } = await import('country-state-city');
        const cityList = City.getCitiesOfState(countryValue, stateValue).map(c => ({
          value: c.name,
          label: c.name
        }));
        setCities(cityList);
        
        // Clear city selection if not in new list
        if (cityValue && !cityList.find(c => c.value === cityValue)) {
          onCityChange?.("");
        }
      } catch (err) {
        console.error('Failed to load cities:', err);
        setCities([]);
      }
    };
    
    loadCities();
  }, [countryValue, stateValue]);

  // Handle country change
  const handleCountryChange = useCallback((countryCode) => {
    const countryName = countries.find(c => c.value === countryCode)?.label || "";
    onCountryChange?.(countryCode, countryName);
    // Reset dependent fields
    onStateChange?.("", "");
    onCityChange?.("");
  }, [countries, onCountryChange, onStateChange, onCityChange]);

  // Handle state change
  const handleStateChange = useCallback((stateCode) => {
    const stateName = states.find(s => s.value === stateCode)?.label || "";
    onStateChange?.(stateCode, stateName);
    // Reset city
    onCityChange?.("");
  }, [states, onStateChange, onCityChange]);

  // Handle city change
  const handleCityChange = useCallback((cityName) => {
    onCityChange?.(cityName);
  }, [onCityChange]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
        <span className="text-sm">Loading locations...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-sm text-destructive p-2 bg-destructive/10 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Country Select */}
      <div className="space-y-2">
        {showLabels && (
          <label className="text-sm font-medium">Country</label>
        )}
        <select
          value={countryValue}
          onChange={(e) => handleCountryChange(e.target.value)}
          disabled={disabled || isLoading}
          className="w-full h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
        >
          <option value="">{placeholder}</option>
          {countries.map((country) => (
            <option key={country.value} value={country.value}>
              {country.label}
            </option>
          ))}
        </select>
      </div>

      {/* State Select */}
      <div className="space-y-2">
        {showLabels && (
          <label className="text-sm font-medium">State/Province</label>
        )}
        <select
          value={stateValue}
          onChange={(e) => handleStateChange(e.target.value)}
          disabled={disabled || !countryValue || isLoading}
          className="w-full h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
        >
          <option value="">{placeholder}</option>
          {states.map((state) => (
            <option key={state.value} value={state.value}>
              {state.label}
            </option>
          ))}
        </select>
      </div>

      {/* City Select */}
      <div className="space-y-2">
        {showLabels && (
          <label className="text-sm font-medium">City</label>
        )}
        <select
          value={cityValue}
          onChange={(e) => handleCityChange(e.target.value)}
          disabled={disabled || !stateValue || isLoading}
          className="w-full h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
        >
          <option value="">{placeholder}</option>
          {cities.map((city) => (
            <option key={city.value} value={city.value}>
              {city.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
