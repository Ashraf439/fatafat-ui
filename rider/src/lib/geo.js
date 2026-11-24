/** Rejects with a readable message; rider-facing errors, not developer ones. */
function geoError(err) {
  if (!("geolocation" in navigator)) return new Error("This device can't share its location.");
  switch (err?.code) {
    case 1:
      return new Error("Location permission is off. Allow location for this app to go online.");
    case 2:
      return new Error("Couldn't get a GPS fix. Move somewhere with a clearer sky and try again.");
    case 3:
      return new Error("Getting your location took too long. Try again.");
    default:
      return new Error("Couldn't read your location.");
  }
}

/** One-off high-accuracy fix: { latitude, longitude, accuracy }. */
export function getCurrentPosition({ timeout = 15_000, maximumAge = 10_000 } = {}) {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(geoError());
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(toFix(pos)),
      (err) => reject(geoError(err)),
      { enableHighAccuracy: true, timeout, maximumAge },
    );
  });
}

export function toFix(pos) {
  return {
    latitude: pos.coords.latitude,
    longitude: pos.coords.longitude,
    accuracy: pos.coords.accuracy,
    heading: pos.coords.heading,
    at: pos.timestamp,
  };
}

export { geoError };

/** Great-circle distance in meters (same formula as the backend's GeoUtils). */
export function distanceMeters(aLat, aLng, bLat, bLng) {
  const toRad = (d) => (Number(d) * Math.PI) / 180;
  const R = 6_371_000;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Decodes a Google/OSRM encoded polyline (precision 5) into [[lat, lng], ...]. */
export function decodePolyline(str, precision = 5) {
  if (!str) return [];
  const factor = 10 ** precision;
  const points = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < str.length) {
    for (const axis of [0, 1]) {
      let result = 0;
      let shift = 0;
      let byte;
      do {
        byte = str.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      const delta = result & 1 ? ~(result >> 1) : result >> 1;
      if (axis === 0) lat += delta;
      else lng += delta;
    }
    points.push([lat / factor, lng / factor]);
  }
  return points;
}

/** Opens turn-by-turn navigation in Google Maps (app on phones, web elsewhere). */
export function navigationUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=two-wheeler`;
}
