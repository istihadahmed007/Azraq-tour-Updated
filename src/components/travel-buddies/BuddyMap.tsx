import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { AVAILABLE_DESTINATIONS } from "../../lib/travelBuddyQueries";
const points: Record<string, [number, number]> = {
  Bangkok: [13.75, 100.5],
  Phuket: [7.88, 98.39],
  Pattaya: [12.92, 100.88],
  Dubai: [25.2, 55.27],
  "Abu Dhabi": [24.45, 54.38],
  "Kuala Lumpur": [3.14, 101.69],
  Langkawi: [6.35, 99.8],
  Penang: [5.42, 100.33],
  Maldives: [4.17, 73.51],
  Bali: [-8.4, 115.18],
  Singapore: [1.35, 103.82],
  "Cox's Bazar": [21.43, 92.01],
  "Sajek Valley": [23.38, 92.29],
  "Sylhet & Sreemangal": [24.89, 91.87],
  "Kathmandu & Pokhara": [27.71, 85.32],
  Istanbul: [41, 28.98],
};
export default function BuddyMap({
  places,
  select,
}: {
  places: string[];
  select: (s: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const handler = useRef(select);
  handler.current = select;
  useEffect(() => {
    const map = L.map(el.current!, { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const bounds = L.latLngBounds([]);
    for (const name of AVAILABLE_DESTINATIONS) {
      if (!points[name]) continue;
      const n = places.filter((p) => p === name).length;
      bounds.extend(points[name]);
      L.circleMarker(points[name], {
        radius: n ? 10 : 6,
        color: "#fff",
        weight: 2,
        fillColor: n ? "#0066ff" : "#477187",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip(name + " · " + n + " open trips")
        .on("click", () => handler.current(name));
    }
    map.fitBounds(bounds, { padding: [16, 16] });
    return () => {
      map.remove();
    };
  }, [places.join("|")]);
  return (
    <div
      ref={el}
      className="relative z-0 h-72 rounded-2xl"
      aria-label="Trip destinations"
    />
  );
}
