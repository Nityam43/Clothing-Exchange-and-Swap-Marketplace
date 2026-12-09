/**
 * AETHER//SWAP Location Service (Indian Subcontinent Edition)
 * Provides multi-tier, zero-config geolocation detection:
 * 1. Checks localStorage cache for instant render without UI layout shift
 * 2. Queries high-availability IP geolocation providers (ipwho.is, freeipapi.com, ipapi.co)
 * 3. Scopes detected nodes exclusively to the Indian Subcontinent (IN, NP, BD, LK, BT, PK, MV)
 */
import { isCountryInSubcontinent, normalizeCountryName } from './subcontinent';

const STORAGE_KEY = 'aether_user_location';

export const getCachedLocation = () => {
  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      // Valid if less than 24 hours old
      if (parsed && parsed.timestamp && Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
        return parsed;
      }
    }
  } catch (_) {}
  return null;
};

export const formatLocation = (loc) => {
  if (!loc) return 'India · Subcontinent Grid';
  if (loc.city && loc.state) return `${loc.city} · ${loc.state}`;
  if (loc.city && loc.country) return `${loc.city} · ${loc.country}`;
  if (loc.city) return loc.city;
  if (loc.country) return loc.country;
  return 'India · Subcontinent Grid';
};

export const detectLocation = async () => {
  let detected = null;

  // Provider 1: ipwho.is (fast, HTTPS, no auth required)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('https://ipwho.is/', { signal: controller.signal });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.city) {
        detected = {
          city: data.city,
          state: data.region || data.region_code || '',
          country: data.country || 'India',
          countryCode: data.country_code || 'IN',
          latitude: data.latitude,
          longitude: data.longitude,
          source: 'ipwho.is',
        };
      }
    }
  } catch (err) {
    // Provider 1 timed out or failed
  }

  // Provider 2: freeipapi.com (fallback)
  if (!detected) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const res = await fetch('https://freeipapi.com/api/json', { signal: controller.signal });
      clearTimeout(timeout);
      if (res.ok) {
        const data = await res.json();
        if (data && data.cityName) {
          detected = {
            city: data.cityName,
            state: data.regionName || '',
            country: data.countryName || 'India',
            countryCode: data.countryCode || 'IN',
            latitude: data.latitude,
            longitude: data.longitude,
            source: 'freeipapi.com',
          };
        }
      }
    } catch (err) {
      // Provider 2 failed
    }
  }

  // Provider 3: ipapi.co (fallback)
  if (!detected) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
      clearTimeout(timeout);
      if (res.ok) {
        const data = await res.json();
        if (data && data.city && !data.error) {
          detected = {
            city: data.city,
            state: data.region || '',
            country: data.country_name || 'India',
            countryCode: data.country_code || 'IN',
            latitude: data.latitude,
            longitude: data.longitude,
            source: 'ipapi.co',
          };
        }
      }
    } catch (err) {
      // Provider 3 failed
    }
  }

  // Regional Scoping: Marketplace serves the Indian Subcontinent exclusively
  if (detected) {
    const inside =
      isCountryInSubcontinent(detected.countryCode) ||
      isCountryInSubcontinent(detected.country);
    detected.isSubcontinent = inside;
    if (inside) {
      detected.country = normalizeCountryName(detected.countryCode || detected.country) || 'India';
    } else {
      // Preserve detected info as metadata, while pinning active hub to Indian Subcontinent
      detected.outsideRegionNote = `Detected IP outside South Asia (${detected.city}, ${detected.country})`;
      detected.city = 'Mumbai';
      detected.state = 'Maharashtra';
      detected.country = 'India';
      detected.countryCode = 'IN';
    }
  } else {
    const cached = getCachedLocation();
    if (cached && cached.isSubcontinent !== false) return cached;
    detected = {
      city: 'India',
      state: 'Subcontinent Grid',
      country: 'India',
      countryCode: 'IN',
      isSubcontinent: true,
      source: 'default',
    };
  }

  detected.formatted = formatLocation(detected);
  detected.timestamp = Date.now();

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(detected));
  } catch (_) {}

  return detected;
};
