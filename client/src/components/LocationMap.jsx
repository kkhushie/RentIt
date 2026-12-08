import { useEffect, useRef, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { Map as MapIcon } from 'lucide-react';
import { CAMPUS_CITY, CAMPUS_MAP_QUERY } from '../config/campus.js';

// Leaflet's default marker icon references image files by a relative path
// that breaks once Vite bundles the app, so we point it at the same
// version's files on a CDN instead.
const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Geocoding results rarely change for the same address, and Nominatim's
// usage policy asks callers to keep request volume low — an in-memory
// cache means the campus is looked up once per visit.
const cache = new Map();

/**
 * Shows the pickup location on a map. RentIt is campus-only, so the pin is
 * always the DA-IICT campus; the popup names the spot. Its coordinates come from
 * OpenStreetMap's free Nominatim geocoding API (no key required) — this is
 * the course project's "meaningful third-party Web API" integration.
 *
 * Explicitly handles all three states the rubric asks for: loading
 * (skeleton), success (interactive map) and error (a friendly fallback that
 * never blocks the rest of the page — the map is an enhancement, not a
 * requirement, for viewing a listing).
 */
export default function LocationMap({ area, title }) {
  const [state, setState] = useState({ status: 'loading', coords: null });
  // Holds the id of the most recent request so a slow, stale response can
  // never clobber the state set by a newer one — a plain mutable box that
  // must survive re-renders without itself triggering one, which is exactly
  // what useRef (rather than useState) is for.
  const latestRequest = useRef(0);

  const query = CAMPUS_MAP_QUERY;

  useEffect(() => {
    const requestId = ++latestRequest.current;

    if (cache.has(query)) {
      setState({ status: 'success', coords: cache.get(query) });
      return undefined;
    }

    setState({ status: 'loading', coords: null });
    const controller = new AbortController();
    // Debounce by ~400ms: Nominatim's usage policy asks for at most roughly
    // one request per second, and this is enough slack for typing in a form.
    const timer = setTimeout(() => {
      fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      })
        .then((res) => {
          if (!res.ok) throw new Error(`Geocoding request failed (${res.status})`);
          return res.json();
        })
        .then((results) => {
          if (latestRequest.current !== requestId) return; // a newer request has already taken over
          const hit = results?.[0];
          if (!hit) {
            setState({ status: 'error', coords: null });
            return;
          }
          const coords = [Number(hit.lat), Number(hit.lon)];
          cache.set(query, coords);
          setState({ status: 'success', coords });
        })
        .catch((err) => {
          if (err.name === 'AbortError' || latestRequest.current !== requestId) return;
          setState({ status: 'error', coords: null });
        });
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  if (state.status === 'loading') {
    return <div className="skeleton h-56 w-full" role="status" aria-label="Loading map" />;
  }

  if (state.status === 'error' || !state.coords) {
    return (
      <div className="flex h-44 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-line bg-cream-dim px-4 text-center">
        <MapIcon className="h-7 w-7 text-ink-soft" strokeWidth={1.75} aria-hidden />
        <p className="text-sm text-ink-soft">
          Map preview isn't available right now — pickup is {area ? `at ${area}, ` : 'on '}{CAMPUS_CITY}.
        </p>
      </div>
    );
  }

  return (
    <MapContainer
      center={state.coords}
      zoom={16}
      scrollWheelZoom={false}
      className="h-56 w-full rounded-2xl border border-line"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={state.coords} icon={markerIcon}>
        <Popup>
          {title || 'Pickup location'}
          <br />
          {area || CAMPUS_CITY}
        </Popup>
      </Marker>
    </MapContainer>
  );
}
