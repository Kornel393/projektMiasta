// Granice Polski
const MIN_LAT = 48.9, MAX_LAT = 55.0, MIN_LNG = 13.9, MAX_LNG = 24.3;

// Czy to liczby leżące w obszarze Polski?
export function isInPoland(lat, lng) {
  return (
    typeof lat === 'number' && typeof lng === 'number' &&
    lat >= MIN_LAT && lat <= MAX_LAT && lng >= MIN_LNG && lng <= MAX_LNG
  );
}

// Odległość w km między dwoma punktami (wzór haversine)
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Punkty: 0 km -> 5000, im dalej, tym mniej
export function calcScore(distanceKm) {
  return Math.round(5000 * Math.exp(-distanceKm / 150));
}
