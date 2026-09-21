// ============================================================
// src/components/tracking/DeliveryMap.jsx
// ============================================================
// Uses React Leaflet + OpenStreetMap — completely free.
// No API key needed. Works offline for tile caching.
//
// Install required packages:
// npm install leaflet react-leaflet
//
// Add to index.html <head>:
// <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
// ============================================================

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

// ── Fix Leaflet default marker icon ──────────────────────────
// WHY: Leaflet's default icons break with bundlers like Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ── Custom marker icons ───────────────────────────────────────
const createIcon = (emoji, size = 36) =>
  L.divIcon({
    html: `<div style="
      font-size:${size}px;
      line-height:1;
      filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));
    ">${emoji}</div>`,
    className:  "",
    iconSize:   [size, size],
    iconAnchor: [size / 2, size],
  });

const AGENT_ICON    = createIcon("🛵", 32);
const CUSTOMER_ICON = createIcon("📍", 32);
const RESTAURANT_ICON = createIcon("🍽️", 28);

// ── Auto-pan map when agent moves ────────────────────────────
const MapController = ({ agentPosition, bounds }) => {
  const map = useMap();

  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (agentPosition) {
      map.panTo(agentPosition, { animate: true, duration: 1 });
    }
  }, [agentPosition, bounds, map]);

  return null;
};

// ── Main map component ────────────────────────────────────────
const DeliveryMap = ({
  agentLat,
  agentLng,
  customerLat,
  customerLng,
  restaurantLat,
  restaurantLng,
  agentName,
  restaurantName,
  deliveryAddress,
}) => {
  // Default center — Mumbai
  const defaultCenter = [19.0760, 72.8777];

  // Use agent position as center if available
  const center = agentLat && agentLng
    ? [agentLat, agentLng]
    : customerLat && customerLng
    ? [customerLat, customerLng]
    : defaultCenter;

  // Calculate bounds to fit all markers
  const allPoints = [
    agentLat      && agentLng      ? [agentLat,      agentLng]      : null,
    customerLat   && customerLng   ? [customerLat,   customerLng]   : null,
    restaurantLat && restaurantLng ? [restaurantLat, restaurantLng] : null,
  ].filter(Boolean);

  const bounds = allPoints.length > 1 ? allPoints : null;

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden">
      <MapContainer
        center={center}
        zoom={14}
        style={{ height: "100%", width: "100%" }}
        zoomControl={true}
        scrollWheelZoom={true}
      >
        {/* OpenStreetMap tiles — free, no API key */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Auto-pan controller */}
        <MapController
          agentPosition={agentLat && agentLng ? [agentLat, agentLng] : null}
          bounds={bounds}
        />

        {/* Delivery Agent marker */}
        {agentLat && agentLng && (
          <Marker position={[agentLat, agentLng]} icon={AGENT_ICON}>
            <Popup>
              <div className="text-center">
                <p className="font-bold text-sm">{agentName ?? "Delivery Agent"}</p>
                <p className="text-xs text-gray-500">On the way to you!</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Customer / Delivery address marker */}
        {customerLat && customerLng && (
          <Marker position={[customerLat, customerLng]} icon={CUSTOMER_ICON}>
            <Popup>
              <div className="text-center">
                <p className="font-bold text-sm">Your Location</p>
                <p className="text-xs text-gray-500">{deliveryAddress}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Restaurant marker */}
        {restaurantLat && restaurantLng && (
          <Marker position={[restaurantLat, restaurantLng]} icon={RESTAURANT_ICON}>
            <Popup>
              <div className="text-center">
                <p className="font-bold text-sm">{restaurantName ?? "Restaurant"}</p>
                <p className="text-xs text-gray-500">Pickup location</p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default DeliveryMap;
