/**
 * AETHER//SWAP Location Service
 * Provides multi-tier, zero-config geolocation detection:
 * 1. Checks localStorage cache for instant render without UI layout shift
 * 2. Queries high-availability IP geolocation providers (ipwho.is, freeipapi.com, ipapi.co)
 * 3. Formats clean cyber node telemetry string (e.g. "Ahmedabad · Gujarat")
 */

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
  if (!loc) return 'Detecting Node...';
  if (loc.city && loc.state) return `${loc.city} · ${loc.state}`;
  if (loc.city && loc.country) return `${loc.city} · ${loc.country}`;
  if (loc.city) return loc.city;
  if (loc.country) return loc.country;
  return 'India · Grid Node';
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

  // Final fallback if all network requests fail
  if (!detected) {
    const cached = getCachedLocation();
    if (cached) return cached;
    detected = {
      city: 'India',
      state: 'National Grid',
      country: 'India',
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

