export interface CountryCodeInfo {
  iso: string;
  name: string;
  dialCode: string;
  flag: string;
  formatPlaceholder: string;
  sampleNumber: string;
}

export const COUNTRY_CODES: CountryCodeInfo[] = [
  {
    iso: 'IN',
    name: 'India',
    dialCode: '+91',
    flag: '🇮🇳',
    formatPlaceholder: '98765 43210',
    sampleNumber: '98765 43210',
  },
  {
    iso: 'US',
    name: 'United States',
    dialCode: '+1',
    flag: '🇺🇸',
    formatPlaceholder: '(555) 728-1920',
    sampleNumber: '(555) 728-1920',
  },
  {
    iso: 'GB',
    name: 'United Kingdom',
    dialCode: '+44',
    flag: '🇬🇧',
    formatPlaceholder: '7911 123456',
    sampleNumber: '7911 123456',
  },
  {
    iso: 'CA',
    name: 'Canada',
    dialCode: '+1',
    flag: '🇨🇦',
    formatPlaceholder: '(416) 555-0192',
    sampleNumber: '(416) 555-0192',
  },
  {
    iso: 'AU',
    name: 'Australia',
    dialCode: '+61',
    flag: '🇦🇺',
    formatPlaceholder: '412 345 678',
    sampleNumber: '412 345 678',
  },
  {
    iso: 'AE',
    name: 'United Arab Emirates',
    dialCode: '+971',
    flag: '🇦🇪',
    formatPlaceholder: '50 123 4567',
    sampleNumber: '50 123 4567',
  },
  {
    iso: 'SG',
    name: 'Singapore',
    dialCode: '+65',
    flag: '🇸🇬',
    formatPlaceholder: '8123 4567',
    sampleNumber: '8123 4567',
  },
  {
    iso: 'DE',
    name: 'Germany',
    dialCode: '+49',
    flag: '🇩🇪',
    formatPlaceholder: '151 12345678',
    sampleNumber: '151 12345678',
  },
  {
    iso: 'FR',
    name: 'France',
    dialCode: '+33',
    flag: '🇫🇷',
    formatPlaceholder: '6 12 34 56 78',
    sampleNumber: '6 12 34 56 78',
  },
  {
    iso: 'JP',
    name: 'Japan',
    dialCode: '+81',
    flag: '🇯🇵',
    formatPlaceholder: '90 1234 5678',
    sampleNumber: '90 1234 5678',
  },
  {
    iso: 'SA',
    name: 'Saudi Arabia',
    dialCode: '+966',
    flag: '🇸🇦',
    formatPlaceholder: '50 123 4567',
    sampleNumber: '50 123 4567',
  },
  {
    iso: 'BR',
    name: 'Brazil',
    dialCode: '+55',
    flag: '🇧🇷',
    formatPlaceholder: '11 98765-4321',
    sampleNumber: '11 98765-4321',
  },
  {
    iso: 'ZA',
    name: 'South Africa',
    dialCode: '+27',
    flag: '🇿🇦',
    formatPlaceholder: '82 123 4567',
    sampleNumber: '82 123 4567',
  },
  {
    iso: 'MX',
    name: 'Mexico',
    dialCode: '+52',
    flag: '🇲🇽',
    formatPlaceholder: '55 1234 5678',
    sampleNumber: '55 1234 5678',
  },
  {
    iso: 'NZ',
    name: 'New Zealand',
    dialCode: '+64',
    flag: '🇳🇿',
    formatPlaceholder: '21 123 4567',
    sampleNumber: '21 123 4567',
  },
  {
    iso: 'IE',
    name: 'Ireland',
    dialCode: '+353',
    flag: '🇮🇪',
    formatPlaceholder: '87 123 4567',
    sampleNumber: '87 123 4567',
  },
  {
    iso: 'MY',
    name: 'Malaysia',
    dialCode: '+60',
    flag: '🇲🇾',
    formatPlaceholder: '12 345 6789',
    sampleNumber: '12 345 6789',
  },
  {
    iso: 'PH',
    name: 'Philippines',
    dialCode: '+63',
    flag: '🇵🇭',
    formatPlaceholder: '917 123 4567',
    sampleNumber: '917 123 4567',
  },
  {
    iso: 'KR',
    name: 'South Korea',
    dialCode: '+82',
    flag: '🇰🇷',
    formatPlaceholder: '10 1234 5678',
    sampleNumber: '10 1234 5678',
  },
  {
    iso: 'NP',
    name: 'Nepal',
    dialCode: '+977',
    flag: '🇳🇵',
    formatPlaceholder: '984 1234567',
    sampleNumber: '984 1234567',
  },
  {
    iso: 'BD',
    name: 'Bangladesh',
    dialCode: '+880',
    flag: '🇧🇩',
    formatPlaceholder: '1712 345678',
    sampleNumber: '1712 345678',
  },
  {
    iso: 'LK',
    name: 'Sri Lanka',
    dialCode: '+94',
    flag: '🇱🇰',
    formatPlaceholder: '71 234 5678',
    sampleNumber: '71 234 5678',
  },
];

export interface DetectedLocationCountry {
  country: CountryCodeInfo;
  reason: string;
  isGps: boolean;
}

/**
 * Intelligent location-based country auto-detection:
 * Evaluates browser timezone, language locales, and GPS coordinates.
 */
export function detectCountryFromLocation(lat?: number, lng?: number): DetectedLocationCountry {
  // 1. If explicit GPS coordinates provided, verify geo bounding boxes
  if (lat !== undefined && lng !== undefined) {
    // India: lat 8..37, lng 68..97.5
    if (lat >= 8.0 && lat <= 37.5 && lng >= 68.0 && lng <= 97.5) {
      const inCountry = COUNTRY_CODES.find((c) => c.iso === 'IN')!;
      return { country: inCountry, reason: 'Live GPS Location (India Coordinates)', isGps: true };
    }
    // US Continental: lat 24..50, lng -125..-66
    if (lat >= 24.0 && lat <= 49.5 && lng >= -125.0 && lng <= -66.5) {
      const usCountry = COUNTRY_CODES.find((c) => c.iso === 'US')!;
      return { country: usCountry, reason: 'Live GPS Location (United States Coordinates)', isGps: true };
    }
    // UK: lat 49.5..60.5, lng -8.5..2.0
    if (lat >= 49.5 && lat <= 60.5 && lng >= -8.5 && lng <= 2.0) {
      const gbCountry = COUNTRY_CODES.find((c) => c.iso === 'GB')!;
      return { country: gbCountry, reason: 'Live GPS Location (UK Coordinates)', isGps: true };
    }
    // Australia: lat -44..-10, lng 112..154
    if (lat >= -44.0 && lat <= -10.0 && lng >= 112.0 && lng <= 154.0) {
      const auCountry = COUNTRY_CODES.find((c) => c.iso === 'AU')!;
      return { country: auCountry, reason: 'Live GPS Location (Australia Coordinates)', isGps: true };
    }
    // UAE: lat 22..26.5, lng 51..56.5
    if (lat >= 22.0 && lat <= 26.5 && lng >= 51.0 && lng <= 56.5) {
      const aeCountry = COUNTRY_CODES.find((c) => c.iso === 'AE')!;
      return { country: aeCountry, reason: 'Live GPS Location (UAE Coordinates)', isGps: true };
    }
  }

  // 2. Evaluate Browser TimeZone
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const tzLower = tz.toLowerCase();

    if (
      tzLower.includes('calcutta') ||
      tzLower.includes('kolkata') ||
      tzLower.includes('india') ||
      tzLower.includes('colombo')
    ) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'IN')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (
      tzLower.includes('new_york') ||
      tzLower.includes('chicago') ||
      tzLower.includes('los_angeles') ||
      tzLower.includes('denver') ||
      tzLower.includes('phoenix') ||
      tzLower.includes('detroit') ||
      tzLower.includes('indiana') ||
      tzLower.includes('america')
    ) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'US')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (tzLower.includes('london') || tzLower.includes('belfast')) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'GB')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (
      tzLower.includes('sydney') ||
      tzLower.includes('melbourne') ||
      tzLower.includes('brisbane') ||
      tzLower.includes('perth') ||
      tzLower.includes('adelaide') ||
      tzLower.includes('australia')
    ) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'AU')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (tzLower.includes('dubai')) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'AE')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (tzLower.includes('singapore')) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'SG')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (tzLower.includes('tokyo')) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'JP')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (tzLower.includes('berlin')) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'DE')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (tzLower.includes('paris')) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'FR')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }

    if (tzLower.includes('toronto') || tzLower.includes('vancouver') || tzLower.includes('edmonton')) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'CA')!,
        reason: `Location Timezone (${tz})`,
        isGps: false,
      };
    }
  } catch {
    // ignore
  }

  // 3. Evaluate Browser Language / Locale
  try {
    const lang = (navigator.language || '').toLowerCase();
    if (
      lang.includes('in') ||
      lang.startsWith('hi') ||
      lang.startsWith('te') ||
      lang.startsWith('ta') ||
      lang.startsWith('mr') ||
      lang.startsWith('bn')
    ) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'IN')!,
        reason: `Regional Locale (${navigator.language})`,
        isGps: false,
      };
    }

    if (lang.includes('gb') || lang === 'en-uk') {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'GB')!,
        reason: `Regional Locale (${navigator.language})`,
        isGps: false,
      };
    }

    if (lang.includes('au')) {
      return {
        country: COUNTRY_CODES.find((c) => c.iso === 'AU')!,
        reason: `Regional Locale (${navigator.language})`,
        isGps: false,
      };
    }
  } catch {
    // ignore
  }

  // Default to India or US based on typical user locale
  const defaultCountry = COUNTRY_CODES.find((c) => c.iso === 'IN') || COUNTRY_CODES[0];
  return {
    country: defaultCountry,
    reason: 'Standard Emergency Dialing Profile',
    isGps: false,
  };
}
