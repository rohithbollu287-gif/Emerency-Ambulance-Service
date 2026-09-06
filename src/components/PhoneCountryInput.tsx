import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Search, Locate, Check, Globe } from 'lucide-react';
import { COUNTRY_CODES, CountryCodeInfo, detectCountryFromLocation } from '../data/countryCodes';

interface PhoneCountryInputProps {
  value: string; // can be just national number or full number with code
  onChange: (fullNumber: string, country: CountryCodeInfo, nationalNumber: string) => void;
  selectedCountry?: CountryCodeInfo;
  onCountryChange?: (country: CountryCodeInfo) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
}

export const PhoneCountryInput: React.FC<PhoneCountryInputProps> = ({
  value,
  onChange,
  selectedCountry: propCountry,
  onCountryChange,
  label = 'Phone Number',
  placeholder,
  disabled = false,
  required = false,
  id = 'phone-country-input',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationDetectionNote, setLocationDetectionNote] = useState<string>('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Initialize selected country with auto-detection based on location/timezone
  const [activeCountry, setActiveCountry] = useState<CountryCodeInfo>(() => {
    if (propCountry) return propCountry;
    // Check if initial value already contains a country code
    const matched = COUNTRY_CODES.find((c) => value.startsWith(c.dialCode));
    if (matched) return matched;
    const detected = detectCountryFromLocation();
    return detected.country;
  });

  // Extract initial national number
  const [nationalNumber, setNationalNumber] = useState<string>(() => {
    let clean = value;
    if (activeCountry && clean.startsWith(activeCountry.dialCode)) {
      clean = clean.replace(activeCountry.dialCode, '').trim();
    }
    return clean;
  });

  // Run location detection on initial mount
  useEffect(() => {
    if (!propCountry) {
      const detected = detectCountryFromLocation();
      setLocationDetectionNote(detected.reason);
      // If no pre-existing number with a different code
      const currentHasOtherCode = COUNTRY_CODES.some(
        (c) => c.iso !== detected.country.iso && value.startsWith(c.dialCode)
      );
      if (!currentHasOtherCode && !value.trim()) {
        setActiveCountry(detected.country);
        if (onCountryChange) onCountryChange(detected.country);
      }
    }
  }, []);

  // Update when prop changes
  useEffect(() => {
    if (propCountry && propCountry.iso !== activeCountry.iso) {
      setActiveCountry(propCountry);
    }
  }, [propCountry]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelectCountry = (country: CountryCodeInfo) => {
    setActiveCountry(country);
    if (onCountryChange) onCountryChange(country);
    setIsOpen(false);
    setSearchQuery('');

    // Trigger parent change with new combined format
    const full = nationalNumber ? `${country.dialCode} ${nationalNumber.trim()}` : country.dialCode;
    onChange(full, country, nationalNumber);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setNationalNumber(raw);
    const full = raw ? `${activeCountry.dialCode} ${raw.trim()}` : '';
    onChange(full, activeCountry, raw);
  };

  const handleLiveGpsDetect = () => {
    setDetectingLocation(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const detected = detectCountryFromLocation(pos.coords.latitude, pos.coords.longitude);
          setActiveCountry(detected.country);
          if (onCountryChange) onCountryChange(detected.country);
          setLocationDetectionNote(`GPS (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°)`);
          setDetectingLocation(false);
          const full = nationalNumber ? `${detected.country.dialCode} ${nationalNumber.trim()}` : detected.country.dialCode;
          onChange(full, detected.country, nationalNumber);
        },
        () => {
          const fallback = detectCountryFromLocation();
          setActiveCountry(fallback.country);
          setLocationDetectionNote(fallback.reason);
          setDetectingLocation(false);
        },
        { timeout: 3500 }
      );
    } else {
      setTimeout(() => {
        const fallback = detectCountryFromLocation();
        setActiveCountry(fallback.country);
        setLocationDetectionNote(fallback.reason);
        setDetectingLocation(false);
      }, 500);
    }
  };

  const filteredCountries = COUNTRY_CODES.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.dialCode.includes(q) ||
      c.iso.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-1.5" ref={dropdownRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="block text-xs font-black uppercase tracking-wider text-[#1b1c1c]">
            {label}
          </label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleLiveGpsDetect}
              disabled={detectingLocation}
              className="text-[10px] font-bold text-[#af101a] hover:underline flex items-center gap-0.5 cursor-pointer disabled:opacity-50"
              title="Detect country automatically from your location"
            >
              <Locate className={`w-3 h-3 ${detectingLocation ? 'animate-spin' : ''}`} />
              <span>{detectingLocation ? 'Detecting...' : 'Detect Country'}</span>
            </button>
            {locationDetectionNote && (
              <span className="text-[9px] text-[#5f5e5e] hidden sm:inline truncate max-w-[140px]" title={locationDetectionNote}>
                ({locationDetectionNote})
              </span>
            )}
          </div>
        </div>
      )}

      {/* Input Group with Country Dropdown trigger + Text Input */}
      <div className="relative flex rounded-xl border border-[#e5e2e1] focus-within:border-[#af101a] focus-within:ring-1 focus-within:ring-[#af101a] bg-[#fcf9f8] transition-all">
        {/* Country Picker Trigger Button */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-3 py-3 rounded-l-xl bg-[#f6f3f2] hover:bg-[#eae7e7] text-[#1b1c1c] border-r border-[#e5e2e1] text-xs font-black tracking-tight transition-colors cursor-pointer shrink-0"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          title={`Selected: ${activeCountry.name} (${activeCountry.dialCode})`}
        >
          <span className="text-base leading-none" role="img" aria-label={activeCountry.name}>
            {activeCountry.flag}
          </span>
          <span className="font-mono text-xs">{activeCountry.dialCode}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-[#5f5e5e] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* National Number Input */}
        <input
          id={id}
          type="tel"
          required={required}
          disabled={disabled}
          value={nationalNumber}
          onChange={handleNumberChange}
          placeholder={placeholder || activeCountry.formatPlaceholder}
          className="flex-1 bg-transparent px-3.5 py-3 text-sm font-semibold text-[#1b1c1c] outline-none placeholder:text-[#5f5e5e]/60"
        />
      </div>

      {/* Floating Dropdown Selector */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-[#e5e2e1] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header & Search */}
          <div className="p-3 bg-[#f6f3f2] border-b border-[#e5e2e1] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-[#1b1c1c]">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#af101a]" />
                Select Country Code
              </span>
              <span className="text-[10px] text-[#5f5e5e] font-normal">
                {COUNTRY_CODES.length} countries
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5f5e5e] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search India, US, +91..."
                autoFocus
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white border border-[#e5e2e1] text-xs font-semibold text-[#1b1c1c] focus:outline-none focus:border-[#af101a]"
              />
            </div>
          </div>

          {/* Quick Shortcuts for India & US */}
          <div className="p-2 bg-[#fff8f7] border-b border-red-100 flex items-center justify-between text-xs">
            <span className="text-[10px] font-bold text-[#af101a] uppercase tracking-wider">Quick Pick:</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectCountry(COUNTRY_CODES.find((c) => c.iso === 'IN')!)}
                className={`px-2 py-0.5 rounded text-[11px] font-black flex items-center gap-1 cursor-pointer transition-colors ${
                  activeCountry.iso === 'IN' ? 'bg-[#af101a] text-white' : 'bg-white border border-red-200 text-red-900 hover:bg-red-50'
                }`}
              >
                <span>🇮🇳</span> India (+91)
              </button>
              <button
                type="button"
                onClick={() => handleSelectCountry(COUNTRY_CODES.find((c) => c.iso === 'US')!)}
                className={`px-2 py-0.5 rounded text-[11px] font-black flex items-center gap-1 cursor-pointer transition-colors ${
                  activeCountry.iso === 'US' ? 'bg-[#af101a] text-white' : 'bg-white border border-red-200 text-red-900 hover:bg-red-50'
                }`}
              >
                <span>🇺🇸</span> US (+1)
              </button>
            </div>
          </div>

          {/* Country List Scrollable */}
          <div className="max-h-56 overflow-y-auto divide-y divide-[#f0eded]">
            {filteredCountries.map((c) => {
              const isSelected = c.iso === activeCountry.iso;
              return (
                <button
                  key={c.iso}
                  type="button"
                  onClick={() => handleSelectCountry(c)}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between hover:bg-[#f6f3f2] transition-colors cursor-pointer ${
                    isSelected ? 'bg-red-50 font-black text-[#af101a]' : 'text-[#1b1c1c]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg leading-none shrink-0" role="img">
                      {c.flag}
                    </span>
                    <span className="text-xs font-bold truncate">{c.name}</span>
                    <span className="text-[10px] font-mono text-[#5f5e5e] uppercase">({c.iso})</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-black">{c.dialCode}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#af101a]" />}
                  </div>
                </button>
              );
            })}
            {filteredCountries.length === 0 && (
              <div className="p-4 text-center text-xs text-[#5f5e5e]">
                No country found matching "{searchQuery}"
              </div>
            )}
          </div>

          {/* Footer Note */}
          <div className="p-2 bg-[#f6f3f2] border-t border-[#e5e2e1] text-[10px] text-[#5f5e5e] flex items-center justify-between px-3">
            <span>Location auto-detection active</span>
            <button
              type="button"
              onClick={handleLiveGpsDetect}
              className="text-[#af101a] font-bold hover:underline cursor-pointer"
            >
              Re-scan GPS
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
