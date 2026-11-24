import { useEffect, useRef } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Inline SVG pins: no image assets to resolve, and they read clearly in sunlight.
const pin = (color, glyph) =>
  L.divIcon({
    className: "",
    iconSize: [36, 44],
    iconAnchor: [18, 42],
    html: `<svg width="36" height="44" viewBox="0 0 36 44" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 43c-1-2-14-16-14-26a14 14 0 0 1 28 0c0 10-13 24-14 26z" fill="${color}" stroke="#fff" stroke-width="2.5"/>
      <text x="18" y="22" font-size="13" font-weight="800" text-anchor="middle" fill="#fff" font-family="system-ui">${glyph}</text>
    </svg>`,
  });

const ICONS = {
  pickup: pin("#cd0000", "R"),
  drop: pin("#15803d", "C"),
  rider: L.divIcon({
    className: "",
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `<span style="display:block;width:22px;height:22px;border-radius:9999px;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 6px rgba(37,99,235,.25)"></span>`,
  }),
};

/** Refits only when `signature` changes (new stage or route), not on every GPS tick. */
function FitBounds({ points, signature }) {
  const map = useMap();
  const pointsRef = useRef(points);
  useEffect(() => {
    pointsRef.current = points;
  });
  useEffect(() => {
    const pts = pointsRef.current;
    if (pts.length === 0) return;
    if (pts.length === 1) map.setView(pts[0], 16);
    else map.fitBounds(pts, { padding: [36, 36], maxZoom: 17 });
  }, [map, signature]);
  return null;
}

/**
 * pickup / drop: [lat, lng] or null. rider: { latitude, longitude } or null.
 * route: [[lat, lng], ...]. focus: "pickup" | "drop", which leg to frame.
 */
export function DeliveryMap({ pickup, drop, rider, route, focus, className }) {
  const riderPoint = rider ? [rider.latitude, rider.longitude] : null;
  const target = focus === "pickup" ? pickup : drop;

  // Frame the current leg: the route's ends when we have one, else rider + target.
  const framing = (route?.length ? [route[0], route[route.length - 1]] : [riderPoint, target]).filter(Boolean);
  const signature = `${focus}:${route?.length ? framing.map((p) => p.join(",")).join("|") : `${target}|${Boolean(riderPoint)}`}`;

  const center = target ?? riderPoint ?? [20.59, 78.96];

  return (
    <MapContainer center={center} zoom={14} zoomControl={false} attributionControl className={className}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {route?.length > 1 && <Polyline positions={route} pathOptions={{ color: "#cd0000", weight: 5, opacity: 0.8 }} />}
      {pickup && <Marker position={pickup} icon={ICONS.pickup} />}
      {drop && <Marker position={drop} icon={ICONS.drop} />}
      {riderPoint && <Marker position={riderPoint} icon={ICONS.rider} />}
      <FitBounds points={framing} signature={signature} />
    </MapContainer>
  );
}
