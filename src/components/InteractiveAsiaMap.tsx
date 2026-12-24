import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Destination, Itinerary, Spot } from '../types';

// Safely patch Leaflet DomUtil to avoid undefined _leaflet_pos crashes on rapid unmount / layer updates
if (typeof window !== 'undefined' && L && L.DomUtil) {
  const originalGetPosition = L.DomUtil.getPosition;
  L.DomUtil.getPosition = function (el: HTMLElement) {
    if (!el) return new L.Point(0, 0);
    try {
      return originalGetPosition.call(this, el) || new L.Point(0, 0);
    } catch {
      return new L.Point(0, 0);
    }
  };
}

interface InteractiveAsiaMapProps {
  destinations: Destination[];
  onSelectDestination: (dest: Destination) => void;
  onOpenQuotation?: (countryOrName: string) => void;
  onQuickGenerateItinerary?: (destName: string) => void;
  itinerary?: Itinerary;
  focusedSpot?: Spot | null;
  className?: string;
  initialRegion?: string;
  compact?: boolean;
}

const DHAKA_HQ = {
  lat: 23.7925,
  lng: 90.4078,
  name: 'Azraq Trips HQ (Dhaka)',
  city: 'Dhaka',
  country: 'Bangladesh',
  phone: '+880 1851-172032',
};

const DAY_PIN_COLORS = ['#086788', '#0D9488', '#2563EB', '#D97706', '#7C3AED', '#E11D48', '#059669'];

const escapeAttr = (str?: string) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

// Visa status classification helper
export const getVisaStatusType = (
  country: string
): { type: 'voa' | 'evisa' | 'embassy'; label: string; color: string; badgeBg: string } => {
  const c = (country || '').toLowerCase();
  if (c.includes('maldives') || c.includes('nepal') || c.includes('bhutan') || c.includes('indonesia')) {
    return {
      type: 'voa',
      label: 'Visa on Arrival / Free',
      color: '#10b981',
      badgeBg: 'bg-emerald-500/20 text-emerald-700 border-emerald-400/40',
    };
  }
  if (
    c.includes('malaysia') ||
    c.includes('singapore') ||
    c.includes('united arab emirates') ||
    c.includes('dubai') ||
    c.includes('sri lanka') ||
    c.includes('vietnam') ||
    c.includes('turkey') ||
    c.includes('türkiye') ||
    c.includes('egypt') ||
    c.includes('georgia')
  ) {
    return {
      type: 'evisa',
      label: 'eVisa Available',
      color: '#086788',
      badgeBg: 'bg-sky-500/20 text-sea border-sky-400/40',
    };
  }
  return {
    type: 'embassy',
    label: 'Embassy / Sticker Required',
    color: '#d97706',
    badgeBg: 'bg-amber-500/20 text-amber-700 border-amber-400/40',
  };
};

// Region classification helper
export const getRegionForCountry = (country: string): string => {
  const c = (country || '').toLowerCase();
  if (
    c.includes('bangladesh') ||
    c.includes('maldives') ||
    c.includes('nepal') ||
    c.includes('bhutan') ||
    c.includes('sri lanka') ||
    c.includes('india')
  ) {
    return 'South Asia';
  }
  if (
    c.includes('thailand') ||
    c.includes('malaysia') ||
    c.includes('singapore') ||
    c.includes('indonesia') ||
    c.includes('vietnam') ||
    c.includes('cambodia') ||
    c.includes('philippines')
  ) {
    return 'Southeast Asia';
  }
  if (c.includes('japan') || c.includes('south korea') || c.includes('china') || c.includes('taiwan')) {
    return 'East Asia';
  }
  if (
    c.includes('united arab emirates') ||
    c.includes('dubai') ||
    c.includes('saudi arabia') ||
    c.includes('qatar') ||
    c.includes('oman') ||
    c.includes('turkey') ||
    c.includes('türkiye') ||
    c.includes('egypt') ||
    c.includes('jordan')
  ) {
    return 'Middle East';
  }
  return 'Asia';
};

interface FlattenedTripStop {
  key: string;
  dayNumber: number;
  stopIndex: number;
  spot: Spot;
  lat: number;
  lng: number;
}

export const InteractiveAsiaMap: React.FC<InteractiveAsiaMapProps> = ({
  destinations,
  onSelectDestination,
  onOpenQuotation,
  onQuickGenerateItinerary,
  itinerary,
  focusedSpot,
  className = '',
  initialRegion = 'All',
  compact = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const flightPathsLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());

  // Stable callback refs so marker layers are NEVER torn down on parent re-renders
  const onSelectRef = useRef(onSelectDestination);
  const onQuoteRef = useRef(onOpenQuotation);
  const onPlanRef = useRef(onQuickGenerateItinerary);
  useEffect(() => {
    onSelectRef.current = onSelectDestination;
    onQuoteRef.current = onOpenQuotation;
    onPlanRef.current = onQuickGenerateItinerary;
  }, [onSelectDestination, onOpenQuotation, onQuickGenerateItinerary]);

  // Extract plottable itinerary stops with coordinates
  const itineraryStops = useMemo<FlattenedTripStop[]>(() => {
    if (!itinerary?.days?.length) return [];
    const matchedDest = destinations.find(
      (d) =>
        itinerary.destination?.toLowerCase().includes(d.name.toLowerCase()) ||
        d.name.toLowerCase().includes((itinerary.destination || '').split(',')[0].trim().toLowerCase())
    );
    const fallbackLat = matchedDest?.lat ?? matchedDest?.coordinates?.lat ?? 13.7563;
    const fallbackLng = matchedDest?.lng ?? matchedDest?.coordinates?.lng ?? 100.5018;

    const list: FlattenedTripStop[] = [];
    let idx = 0;
    itinerary.days.forEach((day) => {
      (day.spots || []).forEach((spot, sIdx) => {
        const angle = (idx * 1.15) % (Math.PI * 2);
        const radius = 0.015 + (idx % 4) * 0.01;
        const lat =
          typeof spot.lat === 'number' && Number.isFinite(spot.lat)
            ? spot.lat
            : Number((fallbackLat + Math.sin(angle) * radius).toFixed(5));
        const lng =
          typeof spot.lng === 'number' && Number.isFinite(spot.lng)
            ? spot.lng
            : Number((fallbackLng + Math.cos(angle) * radius).toFixed(5));
        list.push({
          key: spot.id || `d${day.dayNumber}-s${sIdx}-${spot.name}`,
          dayNumber: day.dayNumber,
          stopIndex: idx + 1,
          spot,
          lat,
          lng,
        });
        idx++;
      });
    });
    return list;
  }, [itinerary, destinations]);

  const hasTripRoute = itineraryStops.length > 0;
  const [mapMode, setMapMode] = useState<'route' | 'hubs'>(hasTripRoute ? 'route' : 'hubs');
  const [selectedRegion, setSelectedRegion] = useState<string>(initialRegion);
  const [selectedVisaFilter, setSelectedVisaFilter] = useState<string>('All');
  const [showFlightCorridors, setShowFlightCorridors] = useState<boolean>(true);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState<boolean>(false);

  // Switch to Trip Route automatically when a new itinerary arrives
  useEffect(() => {
    if (hasTripRoute) {
      setMapMode('route');
    } else {
      setMapMode('hubs');
    }
  }, [itinerary?.id, hasTripRoute]);

  const filteredList = useMemo(() => {
    return destinations.filter((dest) => {
      const lat = dest.lat ?? dest.coordinates?.lat;
      const lng = dest.lng ?? dest.coordinates?.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number') return false;

      const region = getRegionForCountry(dest.country);
      const visaStatus = getVisaStatusType(dest.country);

      const matchesRegion = selectedRegion === 'All' || region === selectedRegion;
      const matchesVisa =
        selectedVisaFilter === 'All' ||
        (selectedVisaFilter === 'voa' && visaStatus.type === 'voa') ||
        (selectedVisaFilter === 'evisa' && visaStatus.type === 'evisa') ||
        (selectedVisaFilter === 'embassy' && visaStatus.type === 'embassy');

      return matchesRegion && matchesVisa;
    });
  }, [destinations, selectedRegion, selectedVisaFilter]);

  // 1. Initialize Leaflet Map ONCE with ResizeObserver + automatic OSM tile fallback
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    let resizeObserver: ResizeObserver | null = null;
    let initTimer: ReturnType<typeof setTimeout> | null = null;

    try {
      if ((container as any)._leaflet_id) {
        delete (container as any)._leaflet_id;
      }

      const map = L.map(container, {
        center: [18.5, 95.0],
        zoom: compact ? 3 : 4,
        minZoom: 2,
        maxZoom: 18,
        zoomControl: false,
        attributionControl: true,
        scrollWheelZoom: true,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Free, keyless OpenStreetMap tiles with clean Voyager-like clarity & automatic fallback
      let tileErrors = 0;
      let fallbackActivated = false;
      const primaryLayer = L.tileLayer(
        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }
      );

      primaryLayer.on('tileerror', () => {
        tileErrors++;
        if (tileErrors >= 3 && !fallbackActivated && mapInstanceRef.current) {
          fallbackActivated = true;
          try {
            map.removeLayer(primaryLayer);
            L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
              attribution: '&copy; OpenStreetMap contributors',
              subdomains: 'abc',
              maxZoom: 19,
            }).addTo(map);
          } catch {
            // ignore
          }
        }
      });

      primaryLayer.addTo(map);

      const flightGroup = L.layerGroup().addTo(map);
      const markersGroup = L.layerGroup().addTo(map);

      flightPathsLayerRef.current = flightGroup;
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;
      setMapReady(true);

      // Keep Leaflet viewport synced whenever container resizes or tab becomes visible
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          if (mapInstanceRef.current) {
            try {
              mapInstanceRef.current.invalidateSize({ animate: false });
            } catch {
              // ignore
            }
          }
        });
        resizeObserver.observe(container);
      }

      initTimer = setTimeout(() => {
        try {
          mapInstanceRef.current?.invalidateSize({ animate: false });
        } catch {
          // ignore
        }
      }, 200);
    } catch (err) {
      console.error('Error initializing Leaflet map:', err);
    }

    return () => {
      if (initTimer) clearTimeout(initTimer);
      if (resizeObserver) resizeObserver.disconnect();
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.stop();
          mapInstanceRef.current.closePopup();
          mapInstanceRef.current.off();
          mapInstanceRef.current.remove();
        } catch {
          // ignore
        }
        mapInstanceRef.current = null;
        markersLayerRef.current = null;
        flightPathsLayerRef.current = null;
        markersByIdRef.current.clear();
        setMapReady(false);
      }
    };
  }, [compact]);

  // 2. Plot Markers & Routes ONLY when mode/filters/data change (NEVER on activeKey click!)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    const flightGroup = flightPathsLayerRef.current;
    if (!mapReady || !map || !markersGroup || !flightGroup) return;

    markersGroup.clearLayers();
    flightGroup.clearLayers();
    markersByIdRef.current.clear();

    if (mapMode === 'route' && itineraryStops.length > 0) {
      // --- MODE A: ITINERARY DAY-BY-DAY ROUTE MAP ---
      const routeCoords: [number, number][] = [];

      itineraryStops.forEach((item) => {
        const pinColor = DAY_PIN_COLORS[(item.dayNumber - 1) % DAY_PIN_COLORS.length];
        routeCoords.push([item.lat, item.lng]);

        const stopIcon = L.divIcon({
          className: 'custom-itinerary-marker',
          html: `
            <div style="position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;">
              <div style="width:36px;height:36px;border-radius:9999px;background:${pinColor};color:#fff;border:3px solid #fff;box-shadow:0 6px 18px rgba(7,26,51,0.28);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;font-family:'DM Sans',sans-serif;">
                D${item.dayNumber}
              </div>
              <div style="margin-top:3px;background:rgba(255,255,255,0.96);color:#071A33;border:1px solid #d8e5ed;border-radius:9999px;padding:1px 8px;font-size:11px;font-weight:600;white-space:nowrap;max-width:155px;overflow:hidden;text-overflow:ellipsis;box-shadow:0 3px 10px rgba(7,26,51,0.12);">
                ${escapeAttr(item.spot.name)}
              </div>
            </div>
          `,
          iconSize: [140, 56],
          iconAnchor: [70, 20],
          popupAnchor: [0, -18],
        });

        const marker = L.marker([item.lat, item.lng], { icon: stopIcon });
        const fallbackMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${item.spot.name} ${itinerary?.destination || ''}`
        )}`;
        const mapsUrl =
          typeof item.spot.googleMapsUrl === 'string' && /^https?:\/\//i.test(item.spot.googleMapsUrl.trim())
            ? item.spot.googleMapsUrl.trim()
            : fallbackMapsUrl;

        const popupHtml = `
          <div style="width:265px;font-family:'DM Sans',sans-serif;color:#071A33;">
            ${
              item.spot.imageUrl
                ? `<div style="position:relative;height:122px;border-radius:12px;overflow:hidden;margin-bottom:10px;background:#eef5f9;">
                    <img src="${escapeAttr(item.spot.imageUrl)}" alt="${escapeAttr(item.spot.name)}" onerror="this.style.display='none'" style="width:100%;height:100%;object-fit:cover;display:block;" />
                    <span style="position:absolute;top:8px;left:8px;background:${pinColor};color:#fff;font-size:11px;font-weight:700;padding:2px 9px;border-radius:999px;">Day ${item.dayNumber} · Stop ${item.stopIndex}</span>
                    ${
                      item.spot.timeSlot
                        ? `<span style="position:absolute;bottom:8px;left:8px;background:rgba(7,26,51,0.78);color:#fff;font-size:10px;font-weight:600;padding:2px 8px;border-radius:999px;">${escapeAttr(item.spot.timeSlot)}</span>`
                        : ''
                    }
                  </div>`
                : ''
            }
            <h4 style="margin:0 0 4px;font-size:14px;font-weight:700;line-height:1.3;color:#111322;">${escapeAttr(item.spot.name)}</h4>
            <p style="margin:0 0 8px;font-size:12px;line-height:1.45;color:#40576c;">${escapeAttr(item.spot.description)}</p>
            ${
              item.spot.aiTip
                ? `<div style="padding:7px 9px;border-radius:10px;background:#f0f8fa;border:1px solid #d8e5ed;font-size:11px;color:#086788;margin-bottom:8px;line-height:1.4;"><strong>Tip:</strong> ${escapeAttr(item.spot.aiTip)}</div>`
                : ''
            }
            <a href="${escapeAttr(mapsUrl)}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;justify-content:center;gap:6px;width:100%;padding:8px 12px;border-radius:10px;background:#086788;color:#fff;font-size:12px;font-weight:600;text-decoration:none;">
              Open in Google Maps ↗
            </a>
          </div>
        `;

        marker.bindPopup(popupHtml, { maxWidth: 295, className: 'azraq-leaflet-popup' });
        marker.on('click', () => setActiveKey(item.key));

        markersGroup.addLayer(marker);
        markersByIdRef.current.set(item.key, marker);
      });

      if (routeCoords.length > 1) {
        const routeLine = L.polyline(routeCoords, {
          color: '#086788',
          weight: 3,
          opacity: 0.78,
          dashArray: '6, 8',
        });
        flightGroup.addLayer(routeLine);
      }

      if (routeCoords.length > 0) {
        const bounds = L.latLngBounds(routeCoords);
        map.fitBounds(bounds, { padding: [55, 55], maxZoom: 13, animate: false });
      }
      return;
    }

    // --- MODE B: ASIA CORRIDOR HUBS MAP ---
    const dhakaIcon = L.divIcon({
      className: 'custom-dhaka-marker',
      html: `
        <div style="position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;">
          <div style="width:36px;height:36px;border-radius:9999px;background:#071A33;border:3px solid #17BEBB;box-shadow:0 6px 18px rgba(7,26,51,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:10px;">
            DAC
          </div>
          <div style="margin-top:3px;background:#fff;border:1px solid #17BEBB;color:#071A33;font-size:11px;font-weight:700;padding:1px 8px;border-radius:9999px;white-space:nowrap;box-shadow:0 3px 10px rgba(7,26,51,0.12);">
            Dhaka HQ
          </div>
        </div>
      `,
      iconSize: [90, 56],
      iconAnchor: [45, 20],
      popupAnchor: [0, -18],
    });

    const dhakaMarker = L.marker([DHAKA_HQ.lat, DHAKA_HQ.lng], { icon: dhakaIcon });
    dhakaMarker.bindPopup(`
      <div style="width:245px;font-family:'DM Sans',sans-serif;color:#071A33;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
          <span style="padding:3px 8px;border-radius:8px;background:#eaf7f8;color:#086788;font-size:11px;font-weight:700;">DAC</span>
          <div>
            <h4 style="margin:0;font-size:14px;font-weight:700;">Azraq Trips HQ</h4>
            <p style="margin:0;font-size:11px;color:#40576c;">Dhaka, Bangladesh</p>
          </div>
        </div>
        <p style="margin:0 0 8px;font-size:12px;color:#40576c;line-height:1.45;">
          Headquarters for air ticketing from DAC, visa processing, and curated Asian holidays.
        </p>
        <div style="padding-top:6px;border-top:1px solid #d8e5ed;display:flex;justify-content:space-between;font-size:11px;">
          <span style="color:#086788;font-weight:600;">Sat–Thu 10 AM–8 PM</span>
          <a href="tel:+8801851172032" style="color:#071A33;font-weight:700;text-decoration:none;">+880 1851-172032</a>
        </div>
      </div>
    `);
    markersGroup.addLayer(dhakaMarker);

    filteredList.forEach((dest) => {
      const lat = dest.lat ?? dest.coordinates?.lat;
      const lng = dest.lng ?? dest.coordinates?.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number') return;

      const visaStatus = getVisaStatusType(dest.country);
      const customIcon = L.divIcon({
        className: 'custom-destination-marker',
        html: `
          <div style="position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;">
            <div style="width:30px;height:30px;border-radius:9999px;background:#fff;border:3px solid ${visaStatus.color};box-shadow:0 5px 14px rgba(7,26,51,0.22);display:flex;align-items:center;justify-content:center;">
              <span style="width:10px;height:10px;border-radius:9999px;background:${visaStatus.color};display:block;"></span>
            </div>
            <div style="margin-top:2px;background:rgba(255,255,255,0.95);border:1px solid #d8e5ed;color:#071A33;font-size:11px;font-weight:600;padding:1px 7px;border-radius:9999px;white-space:nowrap;box-shadow:0 2px 8px rgba(7,26,51,0.1);">
              ${escapeAttr(dest.name)}
            </div>
          </div>
        `,
        iconSize: [110, 50],
        iconAnchor: [55, 16],
        popupAnchor: [0, -16],
      });

      const marker = L.marker([lat, lng], { icon: customIcon });
      const quoteBtnId = `map-quote-btn-${dest.id}`;
      const exploreBtnId = `map-explore-btn-${dest.id}`;
      const planBtnId = `map-plan-btn-${dest.id}`;

      const popupHtml = `
        <div style="width:265px;font-family:'DM Sans',sans-serif;color:#071A33;">
          <div style="position:relative;height:112px;border-radius:12px;overflow:hidden;margin-bottom:8px;background:#eef5f9;">
            <img src="${escapeAttr(dest.imageUrl || dest.thumbnailUrl)}" alt="${escapeAttr(dest.name)}" onerror="this.style.display='none'" style="width:100%;height:100%;object-fit:cover;display:block;" />
            <span style="position:absolute;top:8px;left:8px;background:rgba(255,255,255,0.95);color:#071A33;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;">${escapeAttr(dest.country)}</span>
            <span style="position:absolute;bottom:8px;right:8px;background:rgba(255,255,255,0.95);color:#086788;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;">★ ${dest.rating || 4.8}</span>
          </div>
          <h4 style="margin:0 0 4px;font-size:15px;font-weight:700;color:#111322;">${escapeAttr(dest.name)}</h4>
          <p style="margin:0 0 8px;font-size:12px;line-height:1.45;color:#40576c;">
            ${escapeAttr(dest.description ? dest.description.slice(0, 95) + (dest.description.length > 95 ? '…' : '') : 'Explore landmarks, stays, and routes from Dhaka.')}
          </p>
          <div style="display:flex;justify-content:space-between;font-size:11px;padding:6px 0;border-top:1px solid #d8e5ed;margin-bottom:8px;color:#40576c;">
            <span style="color:#086788;font-weight:600;">${escapeAttr(visaStatus.label)}</span>
            <span style="font-weight:700;color:#111322;">${escapeAttr(dest.bestTimeToVisit || 'Nov – Mar')}</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button id="${planBtnId}" type="button" style="flex:1;padding:8px 10px;border-radius:10px;background:#086788;color:#fff;font-size:12px;font-weight:600;border:none;cursor:pointer;">
              Plan Trip
            </button>
            <button id="${quoteBtnId}" type="button" style="padding:8px 10px;border-radius:10px;background:#eef6f9;color:#071A33;font-size:12px;font-weight:600;border:1px solid #d8e5ed;cursor:pointer;">
              Visa
            </button>
            <button id="${exploreBtnId}" type="button" style="padding:8px 10px;border-radius:10px;background:#fff;color:#071A33;font-size:12px;font-weight:600;border:1px solid #d8e5ed;cursor:pointer;">
              Guide
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 295, className: 'azraq-leaflet-popup' });
      marker.on('click', () => setActiveKey(dest.id));
      marker.on('popupopen', () => {
        const quoteBtn = document.getElementById(quoteBtnId);
        const exploreBtn = document.getElementById(exploreBtnId);
        const planBtn = document.getElementById(planBtnId);

        if (quoteBtn) {
          quoteBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            onQuoteRef.current?.(dest.country || dest.name);
          };
        }
        if (exploreBtn) {
          exploreBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelectRef.current?.(dest);
          };
        }
        if (planBtn) {
          planBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onPlanRef.current) {
              onPlanRef.current(`${dest.name}, ${dest.country}`);
            } else {
              onSelectRef.current?.(dest);
            }
          };
        }
      });

      markersGroup.addLayer(marker);
      markersByIdRef.current.set(dest.id, marker);

      if (showFlightCorridors) {
        const midLat = (DHAKA_HQ.lat + lat) / 2 + Math.abs(DHAKA_HQ.lng - lng) * 0.08;
        const midLng = (DHAKA_HQ.lng + lng) / 2;
        const flightLine = L.polyline(
          [
            [DHAKA_HQ.lat, DHAKA_HQ.lng],
            [midLat, midLng],
            [lat, lng],
          ],
          {
            color: '#086788',
            weight: 1.5,
            opacity: 0.42,
            dashArray: '4, 8',
          }
        );
        flightGroup.addLayer(flightLine);
      }
    });
  }, [mapReady, mapMode, itineraryStops, filteredList, showFlightCorridors, itinerary?.destination]);

  // 3. Focus a specific spot whenever user clicks "Focus Map" in PlannerView
  useEffect(() => {
    if (!focusedSpot || !mapInstanceRef.current || !mapReady) return;
    if (hasTripRoute && mapMode !== 'route') {
      setMapMode('route');
    }
    const target = itineraryStops.find(
      (s) =>
        (focusedSpot.id && s.spot.id === focusedSpot.id) ||
        s.spot.name.toLowerCase() === focusedSpot.name.toLowerCase()
    );
    if (!target) return;

    const timer = setTimeout(() => {
      const map = mapInstanceRef.current;
      if (!map) return;
      setActiveKey(target.key);
      map.flyTo([target.lat, target.lng], 14, { duration: 1.0 });
      const marker = markersByIdRef.current.get(target.key);
      if (marker) {
        setTimeout(() => marker.openPopup(), 450);
      }
    }, 120);

    return () => clearTimeout(timer);
  }, [focusedSpot, mapReady, itineraryStops, hasTripRoute, mapMode]);

  const handleCenterDhaka = () => {
    setMapMode('hubs');
    setTimeout(() => {
      mapInstanceRef.current?.flyTo([DHAKA_HQ.lat, DHAKA_HQ.lng], 6, { duration: 1.1 });
    }, 50);
  };

  const handleResetView = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (mapMode === 'route' && itineraryStops.length > 0) {
      const bounds = L.latLngBounds(itineraryStops.map((s) => [s.lat, s.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 13 });
    } else {
      map.flyTo([18.5, 95.0], compact ? 3 : 4, { duration: 1.1 });
    }
  };

  const handleFlyToHub = (dest: Destination) => {
    const lat = dest.lat ?? dest.coordinates?.lat;
    const lng = dest.lng ?? dest.coordinates?.lng;
    setActiveKey(dest.id);
    if (typeof lat === 'number' && typeof lng === 'number' && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([lat, lng], 6, { duration: 1.0 });
      const marker = markersByIdRef.current.get(dest.id);
      if (marker) {
        setTimeout(() => marker.openPopup(), 450);
      }
    }
  };

  const handleFlyToStop = (stop: FlattenedTripStop) => {
    setActiveKey(stop.key);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([stop.lat, stop.lng], 14, { duration: 0.9 });
      const marker = markersByIdRef.current.get(stop.key);
      if (marker) {
        setTimeout(() => marker.openPopup(), 400);
      }
    }
  };

  const regions = ['All', 'South Asia', 'Southeast Asia', 'East Asia', 'Middle East'];

  return (
    <div
      className={`relative flex flex-col rounded-[22px] overflow-hidden border border-white/90 bg-white/80 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_0_0_1px_rgba(7,26,51,0.06),0_14px_34px_-12px_rgba(14,45,70,0.16)] ${className}`}
    >
      {/* Top Control Ribbon */}
      <div className="p-3.5 sm:p-4 bg-white/90 border-b border-[#d8e5ed] flex flex-col lg:flex-row lg:items-center justify-between gap-3 z-10">
        {/* Left: Mode Toggle (if itinerary present) OR Region Pills */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-0.5 lg:pb-0">
          {hasTripRoute && (
            <div className="inline-flex items-center p-1 rounded-xl bg-[#eef6f9] border border-[#d8e5ed] shrink-0 mr-1">
              <button
                type="button"
                onClick={() => setMapMode('route')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer min-h-[34px] ${
                  mapMode === 'route'
                    ? 'bg-[#086788] text-white shadow-xs'
                    : 'text-[#071A33] hover:text-[#086788]'
                }`}
              >
                Trip Route ({itineraryStops.length})
              </button>
              <button
                type="button"
                onClick={() => setMapMode('hubs')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer min-h-[34px] ${
                  mapMode === 'hubs'
                    ? 'bg-[#086788] text-white shadow-xs'
                    : 'text-[#071A33] hover:text-[#086788]'
                }`}
              >
                Asia Hubs ({filteredList.length})
              </button>
            </div>
          )}

          {mapMode === 'hubs' ? (
            regions.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer min-h-[34px] flex items-center ${
                  selectedRegion === region
                    ? 'bg-[#086788] text-white shadow-xs'
                    : 'bg-[#f2f7fa] text-[#40576c] hover:bg-[#e5f3f7] hover:text-[#071A33] border border-[#d8e5ed]'
                }`}
              >
                {region}
              </button>
            ))
          ) : (
            <div className="text-xs text-[#40576c] font-medium flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[#086788]" />
              <span>
                Showing <strong className="text-[#071A33]">{itineraryStops.length} planned stops</strong> in{' '}
                <strong className="text-[#071A33]">{itinerary?.destination}</strong> — click any pin for tips &amp; Google Maps.
              </span>
            </div>
          )}
        </div>

        {/* Right: Filters & Actions */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
          {mapMode === 'hubs' && (
            <>
              <div className="flex items-center gap-1.5 bg-[#f2f7fa] rounded-xl px-2.5 py-1 border border-[#d8e5ed] min-h-[36px]">
                <span className="text-[11px] text-[#40576c] font-semibold uppercase">Visa:</span>
                <select
                  value={selectedVisaFilter}
                  onChange={(e) => setSelectedVisaFilter(e.target.value)}
                  className="bg-transparent text-[#071A33] text-xs font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="voa">Visa on Arrival</option>
                  <option value="evisa">eVisa</option>
                  <option value="embassy">Embassy</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowFlightCorridors((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[36px] ${
                  showFlightCorridors
                    ? 'bg-[#eaf7f8] border-[#086788]/40 text-[#086788]'
                    : 'bg-[#f2f7fa] border-[#d8e5ed] text-[#40576c]'
                }`}
              >
                Flight Paths
              </button>

              <button
                type="button"
                onClick={handleCenterDhaka}
                className="px-3 py-1.5 rounded-xl bg-[#f2f7fa] hover:bg-[#eaf7f8] border border-[#d8e5ed] text-[#071A33] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer min-h-[36px]"
              >
                <span className="w-2 h-2 rounded-full bg-[#17BEBB]" />
                <span>Dhaka HQ</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleResetView}
            title="Fit map to view"
            className="px-3 py-1.5 rounded-xl bg-[#f2f7fa] hover:bg-[#eaf7f8] border border-[#d8e5ed] text-[#071A33] text-xs font-semibold transition-colors cursor-pointer min-h-[36px]"
          >
            Fit View
          </button>
        </div>
      </div>

      {/* Main Map Canvas */}
      <div className="relative w-full h-[440px] sm:h-[520px] md:h-[560px] bg-[#e9f2f7]">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Bottom-Left Compact Legend */}
        <div className="absolute bottom-4 left-4 z-[400] max-w-[260px] bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-[#d8e5ed] shadow-md text-xs text-[#40576c] space-y-1.5 pointer-events-auto">
          {mapMode === 'route' ? (
            <>
              <div className="text-[#086788] font-bold text-xs">Day-by-Day Route Legend</div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {Array.from(new Set<number>(itineraryStops.map((s) => s.dayNumber))).map((dayNum) => (
                  <span
                    key={dayNum}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f3f8fb] border border-[#d8e5ed] text-[11px] font-semibold text-[#071A33]"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: DAY_PIN_COLORS[(dayNum - 1) % DAY_PIN_COLORS.length] }}
                    />
                    Day {dayNum}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="text-[#086788] font-bold text-xs">Dhaka (DAC) Flight Corridors</div>
              <div className="flex flex-wrap gap-2.5 text-[11px] font-semibold text-[#071A33]">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> VoA / Free
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#086788]" /> eVisa
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500" /> Embassy
                </span>
              </div>
            </>
          )}
        </div>

        {/* Floating Quick Rail (Trip Stops or Asian Hubs) */}
        <div className="absolute top-4 right-4 z-[400] hidden lg:flex flex-col gap-1.5 max-h-[450px] overflow-y-auto hide-scrollbar p-2.5 bg-white/95 backdrop-blur-md rounded-2xl border border-[#d8e5ed] shadow-md w-[215px]">
          {mapMode === 'route' ? (
            <>
              <div className="text-xs font-bold text-[#086788] px-1 pb-1 border-b border-[#d8e5ed]">
                Itinerary Stops ({itineraryStops.length})
              </div>
              {itineraryStops.map((stop) => (
                <button
                  key={stop.key}
                  type="button"
                  onClick={() => handleFlyToStop(stop)}
                  className={`px-2.5 py-2 rounded-xl text-left text-xs transition-all flex items-center gap-2 cursor-pointer ${
                    activeKey === stop.key
                      ? 'bg-[#086788] text-white font-semibold'
                      : 'bg-[#f4f8fb] hover:bg-[#e6f3f7] text-[#071A33]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 text-white"
                    style={{
                      backgroundColor:
                        activeKey === stop.key
                          ? 'rgba(255,255,255,0.22)'
                          : DAY_PIN_COLORS[(stop.dayNumber - 1) % DAY_PIN_COLORS.length],
                    }}
                  >
                    D{stop.dayNumber}
                  </span>
                  <span className="truncate">{stop.spot.name}</span>
                </button>
              ))}
            </>
          ) : (
            <>
              <div className="text-xs font-bold text-[#086788] px-1 pb-1 border-b border-[#d8e5ed]">
                Asian Hubs ({filteredList.length})
              </div>
              {filteredList.slice(0, 40).map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => handleFlyToHub(dest)}
                  className={`px-2.5 py-1.5 rounded-xl text-left text-xs transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                    activeKey === dest.id
                      ? 'bg-[#086788] text-white font-semibold'
                      : 'bg-[#f4f8fb] hover:bg-[#e6f3f7] text-[#071A33]'
                  }`}
                >
                  <span className="truncate">{dest.name}</span>
                  <span className="text-[11px] opacity-80 shrink-0">★ {dest.rating || 4.8}</span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
