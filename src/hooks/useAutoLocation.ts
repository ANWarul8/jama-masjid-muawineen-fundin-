import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Coordinates,
  DEFAULT_COORDINATES,
  LocationSource,
  calculateDistanceKm,
} from '../lib/prayerTimes';
import { Language } from '../types';

export type GeolocationPermissionState = 'granted' | 'prompt' | 'denied' | 'unsupported';

export type LocationErrorCode =
  | 'gps_denied'
  | 'gps_unavailable'
  | 'gps_timeout'
  | 'gps_unsupported'
  | 'geocode_failed'
  | null;

interface ResolvedAddressResult {
  formattedAddress: string;
  shortLocation: string;
  streetAddress?: string;
  locality?: string;
  district?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  provider: string;
  quotaExceeded?: boolean;
}

const STORAGE_KEY = 'mosque_prayer_coords_v3';
const LEGACY_STORAGE_KEYS = ['mosque_prayer_coords_v2', 'mosque_prayer_coords'];
const ADDRESS_MOVEMENT_THRESHOLD_KM = 0.12; // 120m movement refreshes live street/locality address
const MAX_ACCEPTED_ACCURACY_METERS = 2000;
const RESUME_REFRESH_COOLDOWN_MS = 90 * 1000;

function isPlaceholderLocationName(name?: string): boolean {
  if (!name) return true;
  const trimmed = name.trim();
  return (
    !trimmed ||
    trimmed === 'موجودہ مقام' ||
    trimmed === 'वर्तमान स्थान' ||
    trimmed === 'Current Location'
  );
}

function loadSavedCoords(): Coordinates {
  try {
    let saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const candidate = localStorage.getItem(legacyKey);
        if (candidate) {
          saved = candidate;
          break;
        }
      }
    }
    if (saved) {
      const parsed = JSON.parse(saved) as Omit<Coordinates, 'source'> & { source?: string };
      if (
        typeof parsed.latitude === 'number' &&
        typeof parsed.longitude === 'number' &&
        !Number.isNaN(parsed.latitude) &&
        !Number.isNaN(parsed.longitude)
      ) {
        const cleanName = parsed.locationName
          ? parsed.locationName.replace(/^📍\s*/, '').replace('Dahar Pur', 'Daharpur')
          : undefined;
        const validSource: LocationSource =
          parsed.source === 'gps' || parsed.source === 'ip'
            ? parsed.source
            : 'default';
        return {
          ...parsed,
          locationName: cleanName || DEFAULT_COORDINATES.locationName,
          fullAddress: parsed.fullAddress || (validSource === 'default' ? DEFAULT_COORDINATES.fullAddress : undefined),
          source: validSource,
        };
      }
    }
  } catch {
    // Ignore malformed storage
  }
  return DEFAULT_COORDINATES;
}

function saveCoords(coords: Coordinates) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(coords));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function notifyMapsQuotaExceeded() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

/**
 * Reverse geocode GPS coordinates to a precise physical street/locality address.
 * Primary: Server-side /api/reverse-geocode proxy (Google Maps Platform Geocoding API v4 + fallbacks)
 * Resilient client fallback: Nominatim zoom=18 + BigDataCloud if backend proxy is temporarily unreachable.
 */
async function reverseGeocodeAddress(
  lat: number,
  lon: number,
  language: Language
): Promise<ResolvedAddressResult | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  // 1. Primary: Server-side proxy (Google Maps Platform Geocoding API v4 + Nominatim + BigDataCloud)
  try {
    const res = await fetchWithTimeout(
      `/api/reverse-geocode?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lon))}&lang=${encodeURIComponent(language)}`,
      8000
    );
    let data: any = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (res.status === 429 || data?.quotaExceeded) {
      notifyMapsQuotaExceeded();
    }

    if (res.ok && data?.ok && typeof data.formattedAddress === 'string' && data.formattedAddress.trim()) {
      const formattedAddress = data.formattedAddress.trim();
      const shortLocation =
        typeof data.shortLocation === 'string' && data.shortLocation.trim()
          ? data.shortLocation.trim()
          : formattedAddress.split(',').slice(0, 2).join(', ').trim();

      return {
        formattedAddress,
        shortLocation,
        streetAddress: typeof data.streetAddress === 'string' ? data.streetAddress.trim() : undefined,
        locality: typeof data.locality === 'string' ? data.locality.trim() : undefined,
        district: typeof data.district === 'string' ? data.district.trim() : undefined,
        state: typeof data.state === 'string' ? data.state.trim() : undefined,
        postalCode: typeof data.postalCode === 'string' ? data.postalCode.trim() : undefined,
        country: typeof data.country === 'string' ? data.country.trim() : undefined,
        provider: typeof data.provider === 'string' ? data.provider : 'google_geocoding',
        quotaExceeded: Boolean(data.quotaExceeded),
      };
    }
  } catch {
    // Fall through to resilient client fallback
  }

  // 2. Fallback: Nominatim zoom=18 (street & building address details)
  try {
    const acceptLang = language === 'ur' ? 'ur,en' : language === 'hi' ? 'hi,en' : 'en';
    const res = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1&accept-language=${encodeURIComponent(acceptLang)}`,
      5500
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address;
      if (addr && typeof addr === 'object') {
        const houseNo = String(addr.house_number || '').trim();
        const road = String(addr.road || addr.pedestrian || addr.footway || '').trim();
        const neighborhood = String(addr.neighbourhood || addr.suburb || addr.hamlet || '').trim() || undefined;
        const locality = String(addr.village || addr.town || addr.city || addr.suburb || '').trim() || undefined;
        const district = String(addr.state_district || addr.county || addr.city_district || '').trim() || undefined;
        const state = String(addr.state || '').trim() || undefined;
        const postalCode = String(addr.postcode || '').trim() || undefined;
        const country = String(addr.country || '').trim() || undefined;

        const streetAddress = [houseNo, road].filter(Boolean).join(' ').trim() || neighborhood;
        const ordered: string[] = [];
        for (const p of [streetAddress, neighborhood, locality, district, state, postalCode, country]) {
          if (p && !ordered.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
            ordered.push(p);
          }
        }
        const formattedAddress = ordered.join(', ') || String(data?.display_name || '').trim();
        const shortPrimary = locality || neighborhood || district || state || country || '';
        const shortSecondary =
          district && district.toLowerCase() !== shortPrimary.toLowerCase()
            ? district
            : state && state.toLowerCase() !== shortPrimary.toLowerCase()
              ? state
              : '';
        const shortLocation =
          shortPrimary && shortSecondary
            ? `${shortPrimary}, ${shortSecondary}`
            : shortPrimary || formattedAddress;

        if (formattedAddress) {
          return {
            formattedAddress,
            shortLocation,
            streetAddress,
            locality,
            district,
            state,
            postalCode,
            country,
            provider: 'nominatim',
          };
        }
      }
    }
  } catch {
    // Fall through to BigDataCloud
  }

  // 3. Fallback: BigDataCloud
  try {
    const locLang = language === 'ur' ? 'ur' : language === 'hi' ? 'hi' : 'en';
    const res = await fetchWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${locLang}`,
      4500
    );
    if (res.ok) {
      const data = await res.json();
      const locality = String(data?.locality || data?.city || '').trim() || undefined;
      const district = String(data?.city || '').trim() || undefined;
      const state = String(data?.principalSubdivision || '').trim() || undefined;
      const postalCode = String(data?.postcode || '').trim() || undefined;
      const country = String(data?.countryName || '').trim() || undefined;
      const parts = [locality, district !== locality ? district : undefined, state, postalCode, country].filter(Boolean) as string[];
      const formattedAddress = parts.join(', ');
      if (formattedAddress) {
        return {
          formattedAddress,
          shortLocation: [locality || district, state].filter(Boolean).join(', ') || formattedAddress,
          locality,
          district,
          state,
          postalCode,
          country,
          provider: 'bigdatacloud',
        };
      }
    }
  } catch {
    // Offline
  }

  return null;
}

/**
 * Network/IP city fallback ONLY when GPS permission is denied or unavailable
 * so travelers still get accurate local prayer timings and locality context.
 */
async function detectIpLocationFallback(language: Language): Promise<Coordinates | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

  try {
    const res = await fetchWithTimeout('https://ipapi.co/json/', 4500);
    if (res.ok) {
      const data = await res.json();
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lon) && Math.abs(lat) > 0.01) {
        const city = String(data?.city || data?.region || '').trim();
        const region = String(data?.region || '').trim();
        const country = String(data?.country_name || '').trim();
        const resolved = await reverseGeocodeAddress(lat, lon, language);
        return {
          latitude: lat,
          longitude: lon,
          locationName: resolved?.shortLocation || city || DEFAULT_COORDINATES.locationName,
          fullAddress:
            resolved?.formattedAddress ||
            [city, region, country].filter(Boolean).join(', ') ||
            DEFAULT_COORDINATES.fullAddress,
          streetAddress: resolved?.streetAddress,
          locality: resolved?.locality || city || undefined,
          district: resolved?.district,
          state: resolved?.state || region || undefined,
          postalCode: resolved?.postalCode || (typeof data?.postal === 'string' ? data.postal : undefined),
          country: resolved?.country || country || undefined,
          geocodeProvider: resolved?.provider,
          source: 'ip',
          updatedAt: Date.now(),
          resolvedLang: language,
        };
      }
    }
  } catch {
    // Try secondary IP/locality service
  }

  try {
    const locLang = language === 'ur' ? 'ur' : language === 'hi' ? 'hi' : 'en';
    const res = await fetchWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=${locLang}`,
      4500
    );
    if (res.ok) {
      const data = await res.json();
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lon) && Math.abs(lat) > 0.01) {
        const locality = String(data?.locality || data?.city || '').trim() || undefined;
        const state = String(data?.principalSubdivision || '').trim() || undefined;
        const country = String(data?.countryName || '').trim() || undefined;
        const formattedAddress = [locality, state, country].filter(Boolean).join(', ');
        return {
          latitude: lat,
          longitude: lon,
          locationName: locality || state || DEFAULT_COORDINATES.locationName,
          fullAddress: formattedAddress || DEFAULT_COORDINATES.fullAddress,
          locality,
          state,
          country,
          geocodeProvider: 'bigdatacloud',
          source: 'ip',
          updatedAt: Date.now(),
          resolvedLang: language,
        };
      }
    }
  } catch {
    // Ignore
  }

  return null;
}

export function useAutoLocation(language: Language) {
  const [coords, setCoords] = useState<Coordinates>(loadSavedCoords);
  const [locating, setLocating] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<LocationErrorCode>(null);
  const [permissionState, setPermissionState] = useState<GeolocationPermissionState>(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'prompt' : 'unsupported'
  );

  const coordsRef = useRef<Coordinates>(coords);
  const languageRef = useRef<Language>(language);
  const lastGeocodedRef = useRef<{ lat: number; lon: number; lang: string; accuracy?: number } | null>(
    coords.source === 'gps' && !isPlaceholderLocationName(coords.locationName) && Boolean(coords.fullAddress)
      ? {
          lat: coords.latitude,
          lon: coords.longitude,
          lang: coords.resolvedLang || '',
          accuracy: coords.accuracyMeters,
        }
      : null
  );
  const lastCheckAtRef = useRef<number>(0);
  const isResolvingRef = useRef<boolean>(false);

  useEffect(() => {
    coordsRef.current = coords;
  }, [coords]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const applyGpsCoordinates = useCallback(
    async (lat: number, lon: number, accuracyMeters?: number, forceGeocode = false) => {
      const lang = languageRef.current;
      const prev = coordsRef.current;
      const lastGeo = lastGeocodedRef.current;

      // Ignore sudden degraded coarse readings once we have an accurate GPS fix (unless forced)
      if (
        !forceGeocode &&
        prev.source === 'gps' &&
        lastGeo &&
        typeof accuracyMeters === 'number' &&
        accuracyMeters > MAX_ACCEPTED_ACCURACY_METERS
      ) {
        return;
      }

      const distFromAnchorKm = lastGeo
        ? calculateDistanceKm(lastGeo.lat, lastGeo.lon, lat, lon)
        : Infinity;

      const movedEnough = distFromAnchorKm >= ADDRESS_MOVEMENT_THRESHOLD_KM;
      const accuracyImprovedSignificantly =
        typeof accuracyMeters === 'number' &&
        typeof lastGeo?.accuracy === 'number' &&
        lastGeo.accuracy > 150 &&
        accuracyMeters < lastGeo.accuracy * 0.4;

      const missingFullAddress = !prev.fullAddress || prev.fullAddress.trim().length < 4;
      const needsAddressResolution =
        !lastGeo ||
        isPlaceholderLocationName(prev.locationName) ||
        missingFullAddress ||
        movedEnough ||
        accuracyImprovedSignificantly ||
        lastGeo.lang !== lang ||
        forceGeocode;

      if (
        !forceGeocode &&
        prev.source === 'gps' &&
        !movedEnough &&
        !accuracyImprovedSignificantly &&
        !missingFullAddress &&
        !isPlaceholderLocationName(prev.locationName)
      ) {
        // Still keep live accuracy/timestamp fresh if language changed
        if (lastGeo && lastGeo.lang !== lang) {
          const localized = await reverseGeocodeAddress(lastGeo.lat, lastGeo.lon, lang);
          if (localized) {
            lastGeocodedRef.current = {
              lat: lastGeo.lat,
              lon: lastGeo.lon,
              lang,
              accuracy: accuracyMeters ?? lastGeo.accuracy,
            };
            const updated: Coordinates = {
              ...prev,
              locationName: localized.shortLocation || prev.locationName,
              fullAddress: localized.formattedAddress,
              streetAddress: localized.streetAddress,
              locality: localized.locality,
              district: localized.district,
              state: localized.state,
              postalCode: localized.postalCode,
              country: localized.country,
              geocodeProvider: localized.provider,
              accuracyMeters: typeof accuracyMeters === 'number' ? Math.round(accuracyMeters) : prev.accuracyMeters,
              resolvedLang: lang,
              updatedAt: Date.now(),
            };
            setCoords(updated);
            saveCoords(updated);
          }
        }
        setLocationError(null);
        return;
      }

      const stableFallbackName = !isPlaceholderLocationName(prev.locationName)
        ? prev.locationName
        : DEFAULT_COORDINATES.locationName;

      // Immediately update coordinates so prayer times & compass react instantly
      if (movedEnough || prev.source !== 'gps' || forceGeocode || accuracyImprovedSignificantly) {
        const immediateCoords: Coordinates = {
          ...prev,
          latitude: lat,
          longitude: lon,
          locationName: stableFallbackName,
          accuracyMeters: typeof accuracyMeters === 'number' ? Math.round(accuracyMeters) : prev.accuracyMeters,
          source: 'gps',
          updatedAt: Date.now(),
          resolvedLang: lastGeo?.lang || prev.resolvedLang,
        };
        setCoords(immediateCoords);
        saveCoords(immediateCoords);
      }

      if (needsAddressResolution) {
        const resolved = await reverseGeocodeAddress(lat, lon, lang);
        if (resolved) {
          lastGeocodedRef.current = {
            lat,
            lon,
            lang,
            accuracy: typeof accuracyMeters === 'number' ? Math.round(accuracyMeters) : undefined,
          };
          const resolvedCoords: Coordinates = {
            latitude: lat,
            longitude: lon,
            locationName: resolved.shortLocation || stableFallbackName,
            fullAddress: resolved.formattedAddress,
            streetAddress: resolved.streetAddress,
            locality: resolved.locality,
            district: resolved.district,
            state: resolved.state,
            postalCode: resolved.postalCode,
            country: resolved.country,
            geocodeProvider: resolved.provider,
            accuracyMeters: typeof accuracyMeters === 'number' ? Math.round(accuracyMeters) : undefined,
            source: 'gps',
            updatedAt: Date.now(),
            resolvedLang: lang,
          };
          setCoords(resolvedCoords);
          saveCoords(resolvedCoords);
          setLocationError(null);
        } else {
          // Coordinates succeeded via GPS, but offline/geocoder failed
          setLocationError('geocode_failed');
        }
      } else {
        setLocationError(null);
      }
    },
    []
  );

  const handleGpsUnavailable = useCallback(
    async (force = false, errorCode: LocationErrorCode = null) => {
      const existing = coordsRef.current;
      if (errorCode) {
        setLocationError(errorCode);
      }
      if (!force && existing.source === 'gps') {
        return;
      }

      // Attempt IP/network city detection so prayer timings still adapt automatically
      const ipCoords = await detectIpLocationFallback(languageRef.current);
      if (ipCoords) {
        setCoords(ipCoords);
        saveCoords(ipCoords);
        return;
      }

      if (existing.source !== 'gps') {
        setCoords(DEFAULT_COORDINATES);
      }
    },
    []
  );

  const refreshLocation = useCallback(
    (force = true) => {
      const now = Date.now();
      if (!force && now - lastCheckAtRef.current < RESUME_REFRESH_COOLDOWN_MS) {
        return;
      }
      if (isResolvingRef.current) return;

      lastCheckAtRef.current = now;
      isResolvingRef.current = true;
      setLocating(true);
      if (force) {
        setLocationError(null);
      }

      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setPermissionState('unsupported');
        void handleGpsUnavailable(force, 'gps_unsupported').finally(() => {
          isResolvingRef.current = false;
          setLocating(false);
        });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          setPermissionState('granted');
          try {
            await applyGpsCoordinates(
              pos.coords.latitude,
              pos.coords.longitude,
              pos.coords.accuracy,
              force
            );
          } finally {
            isResolvingRef.current = false;
            setLocating(false);
          }
        },
        async (err) => {
          let code: LocationErrorCode = 'gps_unavailable';
          if (err?.code === 1) {
            code = 'gps_denied';
            setPermissionState('denied');
          } else if (err?.code === 3) {
            code = 'gps_timeout';
          } else if (err?.code === 2) {
            code = 'gps_unavailable';
          }
          await handleGpsUnavailable(force, code);
          isResolvingRef.current = false;
          setLocating(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 14000,
          maximumAge: force ? 0 : 30000,
        }
      );
    },
    [applyGpsCoordinates, handleGpsUnavailable]
  );

  const setManualLocation = useCallback((next: Omit<Coordinates, 'source' | 'updatedAt'>) => {
    const updated: Coordinates = {
      ...next,
      source: 'manual',
      updatedAt: Date.now(),
      resolvedLang: languageRef.current,
    };
    lastGeocodedRef.current = {
      lat: updated.latitude,
      lon: updated.longitude,
      lang: languageRef.current,
    };
    setCoords(updated);
    saveCoords(updated);
    setLocationError(null);
  }, []);

  const resetToLiveGps = useCallback(() => {
    lastGeocodedRef.current = null;
    refreshLocation(true);
  }, [refreshLocation]);

  // 0. Monitor live Geolocation permission transitions so granting GPS immediately refreshes address
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setPermissionState('unsupported');
      return;
    }
    if (!navigator.permissions || typeof navigator.permissions.query !== 'function') {
      return;
    }
    let active = true;
    let permStatus: PermissionStatus | null = null;
    const handlePermChange = () => {
      if (!active || !permStatus) return;
      const next = permStatus.state as GeolocationPermissionState;
      setPermissionState(next);
      if (next === 'granted') {
        lastGeocodedRef.current = null;
        refreshLocation(true);
      } else if (next === 'denied') {
        setLocationError('gps_denied');
      }
    };

    void navigator.permissions
      .query({ name: 'geolocation' as PermissionName })
      .then((status) => {
        if (!active) return;
        permStatus = status;
        setPermissionState(status.state as GeolocationPermissionState);
        status.addEventListener('change', handlePermChange);
      })
      .catch(() => {
        // Safari/older browsers may not support permissions.query('geolocation')
      });

    return () => {
      active = false;
      if (permStatus) {
        permStatus.removeEventListener('change', handlePermChange);
      }
    };
  }, [refreshLocation]);

  // 1. Auto-detect high-accuracy GPS on mount + continuous live watchPosition for dynamic address updates
  useEffect(() => {
    refreshLocation(false);

    let watchId: number | null = null;
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setPermissionState('granted');
          const anchor = lastGeocodedRef.current || {
            lat: coordsRef.current.latitude,
            lon: coordsRef.current.longitude,
            lang: coordsRef.current.resolvedLang || '',
            accuracy: coordsRef.current.accuracyMeters,
          };
          const movedKm = calculateDistanceKm(
            anchor.lat,
            anchor.lon,
            pos.coords.latitude,
            pos.coords.longitude
          );
          const accuracyImproved =
            typeof pos.coords.accuracy === 'number' &&
            typeof anchor.accuracy === 'number' &&
            anchor.accuracy > 150 &&
            pos.coords.accuracy < anchor.accuracy * 0.4;

          if (
            coordsRef.current.source !== 'gps' ||
            !coordsRef.current.fullAddress ||
            movedKm >= ADDRESS_MOVEMENT_THRESHOLD_KM ||
            accuracyImproved
          ) {
            void applyGpsCoordinates(
              pos.coords.latitude,
              pos.coords.longitude,
              pos.coords.accuracy,
              false
            );
          }
        },
        (err) => {
          if (err?.code === 1) {
            setPermissionState('denied');
            setLocationError('gps_denied');
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 15000,
        }
      );
    }

    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        refreshLocation(false);
      }
    };

    const handleOnline = () => {
      const current = coordsRef.current;
      if (current.source !== 'gps') {
        refreshLocation(false);
      } else if (isPlaceholderLocationName(current.locationName) || !current.fullAddress) {
        void reverseGeocodeAddress(
          current.latitude,
          current.longitude,
          languageRef.current
        ).then((resolved) => {
          if (resolved) {
            lastGeocodedRef.current = {
              lat: current.latitude,
              lon: current.longitude,
              lang: languageRef.current,
              accuracy: current.accuracyMeters,
            };
            const updated: Coordinates = {
              ...current,
              locationName: resolved.shortLocation || current.locationName,
              fullAddress: resolved.formattedAddress,
              streetAddress: resolved.streetAddress,
              locality: resolved.locality,
              district: resolved.district,
              state: resolved.state,
              postalCode: resolved.postalCode,
              country: resolved.country,
              geocodeProvider: resolved.provider,
              resolvedLang: languageRef.current,
              updatedAt: Date.now(),
            };
            setCoords(updated);
            saveCoords(updated);
            setLocationError(null);
          }
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('online', handleOnline);

    return () => {
      if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('online', handleOnline);
    };
  }, [applyGpsCoordinates, refreshLocation]);

  // 2. Re-localize resolved physical address & short location name when app language switches
  useEffect(() => {
    const current = coordsRef.current;
    const anchor = lastGeocodedRef.current;
    if (
      (current.source === 'gps' || current.source === 'ip') &&
      (current.resolvedLang !== language || !current.fullAddress)
    ) {
      const targetLat = anchor?.lat ?? current.latitude;
      const targetLon = anchor?.lon ?? current.longitude;
      void reverseGeocodeAddress(targetLat, targetLon, language).then((resolved) => {
        if (resolved) {
          lastGeocodedRef.current = {
            lat: targetLat,
            lon: targetLon,
            lang: language,
            accuracy: current.accuracyMeters,
          };
          const updated: Coordinates = {
            ...current,
            locationName: resolved.shortLocation || current.locationName,
            fullAddress: resolved.formattedAddress,
            streetAddress: resolved.streetAddress,
            locality: resolved.locality,
            district: resolved.district,
            state: resolved.state,
            postalCode: resolved.postalCode,
            country: resolved.country,
            geocodeProvider: resolved.provider,
            resolvedLang: language,
            updatedAt: Date.now(),
          };
          setCoords(updated);
          saveCoords(updated);
        }
      });
    }
  }, [language]);

  return {
    coords,
    locating,
    locationError,
    permissionState,
    refreshLocation: () => refreshLocation(true),
    setManualLocation,
    resetToLiveGps,
  };
}
