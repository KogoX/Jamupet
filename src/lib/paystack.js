import React from "react";
import PaystackPop from "@paystack/inline-js";
import { searchLocationAliases } from "./kenyaLocations";

export const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

export const KES_CENTS_PER_KM = 130 * 100;
export const KES_CENTS_PER_MINUTE = 20 * 100;
export const BASE_FARE_CENTS = 1000 * 100;
export const BASE_DISTANCE_KM = 3.0;
const RESERVATION_PERCENTAGE = 0.2;
const MAPBOX_GEOCODING_URL = "https://api.mapbox.com/geocoding/v5/mapbox.places";
const MAPBOX_DIRECTIONS_URL = "https://api.mapbox.com/directions/v5/mapbox/driving";
const KENYA_BBOX = "33.501,-4.899,41.899,5.430";
const NAIROBI_PROXIMITY = "36.8219,-1.2921";
const MAPBOX_TYPES = "poi,address,place,locality,neighborhood,region";
const DEFAULT_MAPBOX_PROXIMITY = { longitude: 36.8219, latitude: -1.2921 };

export function getReservationAmount(totalPriceCents) {
  return Math.round(totalPriceCents * RESERVATION_PERCENTAGE);
}

let usdToKesRate = 130;
if (typeof window !== 'undefined') {
  if (window.__usdToKesRate) {
    usdToKesRate = window.__usdToKesRate;
  } else {
    try {
      const cached = localStorage.getItem('usd_to_kes_rate');
      if (cached) {
        const parsed = parseFloat(cached);
        if (parsed > 0) {
          usdToKesRate = parsed;
          window.__usdToKesRate = parsed;
        }
      }
    } catch (e) {}
    
    fetch('https://open.er-api.com/v6/latest/USD')
      .then(res => res.json())
      .then(data => {
        const rate = data?.rates?.KES;
        if (rate && rate > 0) {
          window.__usdToKesRate = rate;
          try {
            localStorage.setItem('usd_to_kes_rate', rate.toString());
          } catch (e) {}
        }
      })
      .catch(err => console.warn("Failed to fetch live USD/KES rate:", err));
  }
}

export function formatKesFromCents(amountCents, options = {}) {
  if (amountCents === undefined || amountCents === null || amountCents === '') return '—';
  const cents = Number(amountCents);
  if (Number.isNaN(cents)) return amountCents;
  
  const currentRate = typeof window !== 'undefined' && window.__usdToKesRate ? window.__usdToKesRate : usdToKesRate;
  const amountKes = cents / 100;
  const amountUsd = amountKes / currentRate;
  
  const formattedUsd = `$${amountUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedKes = `KES ${amountKes.toLocaleString()}`;
  
  const { 
    inline = false, 
    usdClassName = 'font-bold text-gray-900 group-hover:text-white transition-colors', 
    kesClassName = 'text-xs text-gray-400 font-normal group-hover:text-white/70 transition-colors' 
  } = options;

  if (inline) {
    return React.createElement(
      'span',
      { className: 'inline-flex items-baseline gap-1.5' },
      React.createElement('span', { className: usdClassName }, formattedUsd),
      React.createElement('span', { className: kesClassName }, `(${formattedKes})`)
    );
  }

  return React.createElement(
    'span',
    { className: 'inline-flex flex-col leading-tight' },
    React.createElement('span', { className: usdClassName }, formattedUsd),
    React.createElement('span', { className: kesClassName }, formattedKes)
  );
}

export function createPaymentReference(bookingId) {
  const cleanBookingId = (bookingId || "booking").toString().replace(/-/g, "").slice(0, 12);
  return `rk_${cleanBookingId}_${Date.now()}`;
}

function getMapboxToken() {
  if (!MAPBOX_ACCESS_TOKEN) {
    throw new Error("Missing VITE_MAPBOX_ACCESS_TOKEN. Add it to your .env.local file.");
  }
  return MAPBOX_ACCESS_TOKEN;
}

function formatMapboxProximity(proximity) {
  const longitude = Number(proximity?.longitude);
  const latitude = Number(proximity?.latitude);

  if (Number.isFinite(longitude) && Number.isFinite(latitude)) {
    return `${longitude},${latitude}`;
  }

  return `${DEFAULT_MAPBOX_PROXIMITY.longitude},${DEFAULT_MAPBOX_PROXIMITY.latitude}`;
}

function inferMapboxType(feature) {
  const placeType = Array.isArray(feature.place_type) ? feature.place_type[0] : "";
  const category = feature.properties?.category?.toLowerCase?.() || "";

  if (category.includes("airport")) return "airport";
  if (category.includes("hotel") || category.includes("lodging")) return "hotel";
  if (category.includes("restaurant") || category.includes("food")) return "restaurant";
  if (category.includes("mall") || category.includes("shopping")) return "mall";
  if (placeType === "place" || placeType === "locality" || placeType === "region") return "city";
  if (placeType === "neighborhood") return "neighborhood";
  if (placeType === "address") return "address";
  return "landmark";
}

function normalizeMapboxFeature(feature) {
  const [longitude, latitude] = feature.center || [];
  const contextLabel = Array.isArray(feature.context)
    ? feature.context.map((item) => item.text).filter(Boolean).join(", ")
    : "";
  const label = feature.place_name || [feature.text, contextLabel].filter(Boolean).join(", ");

  return {
    label,
    shortLabel: feature.text || label,
    latitude: Number(latitude),
    longitude: Number(longitude),
    type: inferMapboxType(feature),
    source: "mapbox",
    providerScore: Math.round((feature.relevance || 0) * 100)
  };
}

export async function geocodeLocation(query) {
  if (!query?.trim()) throw new Error("Location is required for distance calculation.");
  
  const cleanQuery = query.trim();

  // 1. Try local Kenya database first (instant, high precision, verified coordinates)
  const localResults = searchLocationAliases(cleanQuery);
  if (localResults.length > 0) {
    return {
      label: localResults[0].fullLabel || localResults[0].label,
      shortLabel: localResults[0].shortLabel,
      latitude: localResults[0].latitude,
      longitude: localResults[0].longitude
    };
  }

  // 2. Try Nominatim (OpenStreetMap) next (accurate Points of Interest in Kenya)
  try {
    const params = new URLSearchParams({
      q: cleanQuery,
      countrycodes: 'ke',
      format: 'json',
      limit: '1'
    });
    const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;
    
    // Add User-Agent header (required by Nominatim) and 1.5s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'RoamKenya/1.0 (booking-app)'
        },
        signal: controller.signal
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          return {
            label: data[0].display_name,
            shortLabel: data[0].name || data[0].display_name.split(',')[0],
            latitude: parseFloat(data[0].lat),
            longitude: parseFloat(data[0].lon)
          };
        }
      }
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (err) {
    console.warn("Nominatim geocode fallback failed or timed out:", err);
  }

  // 3. Fallback to Mapbox Geocoding API
  const params = new URLSearchParams({
    access_token: getMapboxToken(),
    autocomplete: "true",
    bbox: KENYA_BBOX,
    country: "ke",
    language: "en",
    limit: "1",
    proximity: NAIROBI_PROXIMITY,
    types: MAPBOX_TYPES
  });
  const url = `${MAPBOX_GEOCODING_URL}/${encodeURIComponent(cleanQuery)}.json?${params.toString()}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to geocode location.");
  const data = await response.json();
  if (!Array.isArray(data?.features) || data.features.length === 0) {
    throw new Error(`Location not found: ${cleanQuery}`);
  }
  return normalizeMapboxFeature(data.features[0]);
}

export async function searchKenyaLocations(query, options = {}) {
  if (!query?.trim() || query.trim().length < 3) return [];

  const { signal, proximity, limit = 8 } = options;
  
  try {
    const params = new URLSearchParams({
      access_token: getMapboxToken(),
      autocomplete: "true",
      bbox: KENYA_BBOX,
      country: "ke",
      language: "en",
      limit: String(limit),
      proximity: formatMapboxProximity(proximity),
      types: MAPBOX_TYPES,
      fuzzyMatch: "true"
    });
    
    const url = `${MAPBOX_GEOCODING_URL}/${encodeURIComponent(query)}.json?${params.toString()}`;
    const response = await fetch(url, { signal });
    
    if (!response.ok) {
      console.warn("Mapbox API error:", response.status);
      return [];
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data?.features)) {
      return [];
    }
    
    // Filter results to ensure they're within Kenya
    const kenyaResults = data.features.filter(feature => {
      if (!feature.center || feature.center.length < 2) return false;
      const [lng, lat] = feature.center;
      // Check if within Kenya bounds
      return lng >= 33.5 && lng <= 42.0 && lat >= -4.9 && lat <= 5.5;
    });
    
    return kenyaResults.map(normalizeMapboxFeature);
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error; // Re-throw AbortError so calling code knows the request was cancelled
    }
    console.error("Location search error:", error);
    return [];
  }
}

export async function reverseGeocodeLocation({ latitude, longitude }) {
  if (!latitude || !longitude) {
    throw new Error("Invalid coordinates provided.");
  }
  
  try {
    // Check if coordinates are within Kenya
    if (longitude < 33.5 || longitude > 42.0 || latitude < -4.9 || latitude > 5.5) {
      console.warn("Coordinates outside Kenya bounds:", { latitude, longitude });
    }
    
    const params = new URLSearchParams({
      access_token: getMapboxToken(),
      country: "ke",
      language: "en",
      // Include all types for reverse geocoding
      types: "address,place,locality,neighborhood,region"
    });
    
    const url = `${MAPBOX_GEOCODING_URL}/${longitude},${latitude}.json?${params.toString()}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      console.warn("Mapbox reverse geocoding error:", response.status);
      throw new Error("Unable to reverse geocode location.");
    }
    
    const data = await response.json();
    const fallback = `${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`;
    
    if (!Array.isArray(data?.features) || data.features.length === 0) {
      // Return coordinates as fallback with a note
      return {
        label: fallback,
        shortLabel: `Location (${fallback})`
      };
    }
    
    return normalizeMapboxFeature(data.features[0]);
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    const fallback = `${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`;
    return {
      label: fallback,
      shortLabel: `Location (${fallback})`
    };
  }
}

export function calculateDistanceKm(start, end) {
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(end.latitude - start.latitude);
  const dLon = toRad(end.longitude - start.longitude);
  const lat1 = toRad(start.latitude);
  const lat2 = toRad(end.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export const VEHICLE_MULTIPLIERS = {
  "Economy Sedan": 1.0,
  "Sedan": 1.0,
  "Executive Sedan": 1.8,
  "SUV": 2.5,
  "SUV (7-seater)": 2.5,
  "Land Cruiser": 3.0,
  "Van": 3.0,
  "Van (10-seater)": 3.0,
  "Van (14-seater)": 3.5,
  "Expedition Van (15-seater)": 3.5,
  "Truck": 4.0,
  "Luxury Car": 4.0,
  "Limousine": 8.0
};

async function calculateMapboxDrivingRoute(start, end) {
  const coordinates = `${start.longitude},${start.latitude};${end.longitude},${end.latitude}`;
  const params = new URLSearchParams({
    access_token: getMapboxToken(),
    alternatives: "false",
    geometries: "geojson",
    overview: "full",
    steps: "false",
    annotations: "duration,distance"
  });
  const response = await fetch(`${MAPBOX_DIRECTIONS_URL}/${coordinates}?${params.toString()}`);
  if (!response.ok) throw new Error(`Mapbox Directions error: ${response.status}`);
  const data = await response.json();
  const route = data?.routes?.[0];

  if (!route || !Number.isFinite(route.distance)) {
    throw new Error("Driving route was not returned by Mapbox.");
  }

  return {
    distanceKm: route.distance / 1000,
    durationMin: Math.round(route.duration / 60)
  };
}

export async function calculateTripPricing({ startQuery, endQuery, startCoords, endCoords, serviceId }) {
  // Flat rate definitions
  const FLAT_RATES = {
    "full-day": 12000 * 100, // 12,000 KES in cents
    "excursion": 5000 * 100,  // 5,000 KES in cents
    "airport-transfer": 5000 * 100,
    "hotel-transfer": 5000 * 100,
  };

  const isFlatRateService = serviceId && FLAT_RATES[serviceId] !== undefined;

  // We can skip geocoding if it's a flat rate service and we don't necessarily need distance
  let startPoint = startCoords;
  let endPoint = endCoords;
  
  if (!isFlatRateService) {
    startPoint = startPoint || (await geocodeLocation(startQuery));
    endPoint = endPoint || (await geocodeLocation(endQuery));
  }
  
  let distanceKm;
  let durationMin = null;
  let usedRoadDistance = false;

  try {
    if (startQuery) {
      startPoint = startCoords ?? (await geocodeLocation(startQuery));
    }
    if (endQuery) {
      endPoint = endCoords ?? (await geocodeLocation(endQuery));
    }

    if (startPoint && endPoint) {
      try {
        const routeResult = await calculateMapboxDrivingRoute(startPoint, endPoint);
        distanceKm = routeResult.distanceKm;
        durationMin = routeResult.durationMin;
        usedRoadDistance = true;

        // Correct Mapbox routing detours in Kenya (where road network data has gaps)
        const straightKm = calculateDistanceKm(startPoint, endPoint);
        if (distanceKm > straightKm * 1.35) {
          console.warn(`⚠️ Mapbox road distance (${distanceKm.toFixed(2)} km) seems to be a detour from straight-line (${straightKm.toFixed(2)} km). Correcting...`);
          distanceKm = straightKm * 1.18;
          durationMin = Math.round(distanceKm * 2.2);
        }

        console.log(`✅ Road distance: ${distanceKm.toFixed(1)} km, ~${durationMin} min drive`);
      } catch (error) {
        console.warn("⚠️ Mapbox Directions failed, using straight-line fallback:", error.message);
        const straightKm = calculateDistanceKm(startPoint, endPoint);
        distanceKm = straightKm * 1.35;
      }
    }
  } catch (err) {
    console.warn("Geocoding/routing failed:", err.message);
  }
  
  // All services now use flat rates or default to 5000 if not specified (for standard transfers)
  const totalPriceCents = isFlatRateService ? FLAT_RATES[serviceId] : 5000 * 100;
  const basePriceCents = totalPriceCents;
  
  const reservationFeeCents = getReservationAmount(totalPriceCents);
  const finalPaymentCents = totalPriceCents - reservationFeeCents;

  return {
    startPoint: startPoint || { label: startQuery, latitude: 0, longitude: 0 },
    endPoint: endPoint || { label: endQuery, latitude: 0, longitude: 0 },
    distanceKm: Number((distanceKm || 0).toFixed(2)),
    durationMin: durationMin || 0,
    usedRoadDistance: usedRoadDistance || false,
    basePriceCents,
    totalPriceCents,
    reservationFeeCents,
    finalPaymentCents,
    multiplier: 1.0
  };
}

export function startPaystackCheckout({
  email,
  amount,
  reference,
  metadata,
  onSuccess,
  onCancel
}) {
  const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY?.trim();
  if (!publicKey) {
    throw new Error("VITE_PAYSTACK_PUBLIC_KEY is missing from this deployment. Add your Paystack public key in Vercel and redeploy.");
  }
  if (!/^pk_(test|live)_[A-Za-z0-9]+$/.test(publicKey)) {
    throw new Error("VITE_PAYSTACK_PUBLIC_KEY must be a Paystack public key beginning with pk_test_ or pk_live_.");
  }

  if (!email) {
    throw new Error("A valid user email is required for Paystack checkout.");
  }

  if (!amount || amount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  const paystack = new PaystackPop();
  paystack.newTransaction({
    key: publicKey,
    email,
    amount,
    currency: "KES",
    reference,
    metadata,
    onSuccess,
    onCancel
  });
}

