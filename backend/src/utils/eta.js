
const EARTH_RADIUS_KM  = 6371;
const AVG_SPEED_KMH    = 20;

// Convert degrees to radians
const toRad = (deg) => deg * (Math.PI / 180);

//Calculate distance between two coordinates 
export const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c; 
};


export const calculateETA = (
  agentLat,
  agentLng,
  customerLat,
  customerLng,
  currentSpeed = AVG_SPEED_KMH
) => {
  const distance = haversineDistance(agentLat, agentLng, customerLat, customerLng);

  // Use current speed if available and reasonable, else use average
  const speed = currentSpeed > 5 && currentSpeed < 120
    ? currentSpeed
    : AVG_SPEED_KMH;

  // ETA in minutes = (distance / speed) * 60
  const etaMinutes = Math.ceil((distance / speed) * 60);

  // Format distance display
  const distanceText = distance < 1
    ? `${Math.round(distance * 1000)} m`
    : `${distance.toFixed(1)} km`;

  // Format ETA display
  const etaText = etaMinutes <= 1
    ? "Arriving now"
    : `${etaMinutes} min`;

  return {
    minutes:      etaMinutes,
    distance:     parseFloat(distance.toFixed(2)),
    distanceText,
    etaText,
  };
};


export const calculateDistance = (
  lat1,
  lng1,
  lat2,
  lng2
) => {
  return haversineDistance(lat1, lng1, lat2, lng2);
};


export const isWithinRadius = (
  lat1,
  lng1,
  lat2,
  lng2,
  radiusKm
) => {
  return haversineDistance(
    lat1,
    lng1,
    lat2,
    lng2
  ) <= radiusKm;
};

// ============================================================
// ETA from distance only
// ============================================================
export const estimateETA = (
  distanceKm,
  averageSpeed = AVG_SPEED_KMH
) => {
  if (distanceKm <= 0) return 0;

  return Math.ceil((distanceKm / averageSpeed) * 60);
};
