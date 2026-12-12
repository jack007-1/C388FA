"use client";
// components/Map3D.js - the tilted 3D map (MapLibre + OpenFreeMap, no key needed).
//
// Two modes:
//  - no stops: shows `places` as category pins (with an optional intro fly-over)
//  - stops:    flies to the day, drops numbered pins one by one and draws the route
// The map redraws pins only when `drawKey` changes, so parents control animations.

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { CATEGORY_COLOURS } from "../lib/places.js";

// OpenFreeMap "liberty": a clear, light street map with 3D buildings (free, no key).
// Kept light on purpose so visitors can read streets and place names easily.
const STYLE = "https://tiles.openfreemap.org/styles/liberty";
const START = { center: [103.8519, 1.2903], zoom: 12.4, pitch: 50, bearing: -15 };
// Intro fly-over: Marina Bay -> Chinatown -> Kampong Glam, about 3 s each.
const TOUR = [
  { center: [103.859, 1.2835], zoom: 15.6, pitch: 62, bearing: -30 },
  { center: [103.8445, 1.2812], zoom: 16, pitch: 60, bearing: 15 },
  { center: [103.8585, 1.3018], zoom: 16, pitch: 60, bearing: 55 },
];
const DROP_GAP_MS = 400;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const line = (coords) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } });

// Frames the points in a tilted view. fitBounds alone drops the tilt, so we work out
// the camera for the tilt first and then fly there.
function frame(map, points, { pad, extra, pitch, bearing, maxZoom, duration }) {
  if (!points.length) return;
  const padding = { top: pad.top + extra, right: pad.right + extra, bottom: pad.bottom + extra, left: pad.left + extra };
  const cam = map.cameraForBounds(boundsOf(points), { padding, pitch, bearing, maxZoom });
  if (!cam) return;
  map.flyTo({ ...cam, pitch, bearing, duration, essential: true });
}

function boundsOf(points) {
  const lngs = points.map((p) => p.lng);
  const lats = points.map((p) => p.lat);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

// Builds one pin. Names are set with textContent so place text can't inject HTML.
function makePin(place, number, colour, glow, onClick) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "pin-anchor";
  el.setAttribute("aria-label", number ? `Stop ${number}: ${place.name}` : place.name);

  const pin = document.createElement("span");
  pin.className = `pin${number ? " pin-stop" : ""}${glow ? " pin-glow" : ""}`;
  pin.style.setProperty("--pin", number ? colour : CATEGORY_COLOURS[place.category]);

  const dot = document.createElement("span");
  dot.className = "pin-dot";
  dot.textContent = number ? String(number) : "";

  const label = document.createElement("span");
  label.className = "pin-label";
  label.textContent = place.name;

  pin.append(dot, label);
  el.append(pin);
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick?.(place.id);
  });
  return el;
}

export default function Map3D({
  places = [],
  stops = [],
  colour = "#F2711C",
  changed,
  drawKey,
  focusId,
  hoverId,
  intro = false,
  padding = { top: 40, right: 40, bottom: 40, left: 40 },
  onPinClick,
}) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const libRef = useRef(null);
  const pinsRef = useRef(new Map()); // place id -> { marker, el }
  const timersRef = useRef([]);
  const stopIntroRef = useRef(null);
  const introStarted = useRef(false);
  const latest = useRef({});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Keep the newest props for the drawing code without re-running it on every render.
  useEffect(() => {
    latest.current = { places, stops, colour, changed, padding, onPinClick, intro };
  });

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    let map;
    (async () => {
      const lib = await import("maplibre-gl");
      if (cancelled || !boxRef.current) return;
      lib.setWorkerUrl("/maplibre-gl-worker.mjs");
      libRef.current = lib;
      map = new lib.Map({ container: boxRef.current, style: STYLE, ...START, maxPitch: 70 });
      mapRef.current = map;
      map.addControl(new lib.NavigationControl({ visualizePitch: true }), "bottom-right");
      map.on("error", () => {
        if (!map.isStyleLoaded() && !map.loaded()) setFailed(true);
      });
      map.on("load", () => {
        if (cancelled) return;
        setFailed(false);
        map.addSource("route", { type: "geojson", data: line([]) });
        map.addLayer({
          id: "route",
          type: "line",
          source: "route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": "#F2711C", "line-width": 5, "line-opacity": 0.9 },
        });
        setReady(true);
      });
    })().catch(() => !cancelled && setFailed(true));

    const pins = pinsRef.current;
    return () => {
      cancelled = true;
      timersRef.current.forEach(clearTimeout);
      pins.clear();
      map?.remove();
      mapRef.current = null;
      // Next.js keeps hidden pages' state, so mark the map as not ready until the new one loads.
      setReady(false);
    };
  }, []);

  function fitPlaces(points, animate) {
    const map = mapRef.current;
    if (!map) return;
    frame(map, points, {
      pad: latest.current.padding,
      extra: 60,
      pitch: 50,
      bearing: -15,
      maxZoom: 15.5,
      duration: animate && !calm() ? 2200 : 0,
    });
  }

  // Intro fly-over, once, before any plan. Any touch on the map stops it.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !intro || introStarted.current) return;
    introStarted.current = true;
    const box = map.getCanvasContainer();
    let stopped = false;
    const stop = () => {
      if (stopped) return;
      stopped = true;
      map.stop();
    };
    stopIntroRef.current = stop;
    const events = ["mousedown", "wheel", "touchstart", "keydown"];
    events.forEach((t) => box.addEventListener(t, stop, { passive: true }));

    if (calm()) {
      fitPlaces(latest.current.places, false);
    } else {
      let i = 0;
      const next = () => {
        if (stopped) return;
        if (i < TOUR.length) {
          map.once("moveend", next);
          map.flyTo({ ...TOUR[i++], duration: 3000, essential: true });
        } else {
          stopped = true;
          fitPlaces(latest.current.places, true);
        }
      };
      next();
    }
    return () => {
      stopped = true;
      events.forEach((t) => box.removeEventListener(t, stop));
    };
  }, [ready, intro]);

  // Draw pins (and the route) whenever drawKey changes.
  useEffect(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!ready || !map || !lib || !map.getSource("route")) return;
    const { places: allPlaces, stops: dayStops, colour: routeColour, changed: glowKeys, intro: hasIntro, padding: pad } =
      latest.current;

    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    pinsRef.current.forEach(({ marker }) => marker.remove());
    pinsRef.current.clear();

    const route = map.getSource("route");
    map.setPaintProperty("route", "line-color", routeColour);
    route.setData(line([]));

    const addPin = (place, number, glow) => {
      const el = makePin(place, number, routeColour, glow, (id) => latest.current.onPinClick?.(id));
      const marker = new lib.Marker({ element: el, anchor: "bottom" }).setLngLat([place.lng, place.lat]).addTo(map);
      pinsRef.current.set(place.id, { marker, el });
    };

    if (dayStops.length) {
      stopIntroRef.current?.();
      const coords = dayStops.map((s) => [s.lng, s.lat]);
      const fast = calm();
      const flyMs = fast ? 0 : 1600;
      frame(map, dayStops, {
        pad,
        extra: 70,
        pitch: 55,
        bearing: -12,
        maxZoom: 15.8,
        duration: flyMs,
      });
      dayStops.forEach((s, i) => {
        const drop = () => {
          addPin(s, i + 1, glowKeys?.has(s.key));
          route.setData(line(coords.slice(0, i + 1)));
        };
        if (fast) drop();
        else timersRef.current.push(setTimeout(drop, flyMs + i * DROP_GAP_MS));
      });
    } else {
      allPlaces.forEach((p) => addPin(p, null, false));
      if (!hasIntro) fitPlaces(allPlaces, true);
    }
  }, [ready, drawKey]);

  // Lift the pin of the card being hovered.
  useEffect(() => {
    pinsRef.current.forEach(({ el }, id) => el.classList.toggle("is-hover", id === hoverId));
  }, [hoverId, drawKey, ready]);

  // Fly to the place whose details are open.
  useEffect(() => {
    const map = mapRef.current;
    pinsRef.current.forEach(({ el }, id) => el.classList.toggle("is-focus", id === focusId));
    if (!ready || !map || !focusId) return;
    const place =
      latest.current.stops.find((s) => s.id === focusId) ?? latest.current.places.find((p) => p.id === focusId);
    if (!place) return;
    stopIntroRef.current?.();
    map.flyTo({
      center: [place.lng, place.lat],
      zoom: 16.2,
      pitch: 60,
      offset: [-200, 0], // keep the place clear of the details panel
      duration: calm() ? 0 : 1200,
      essential: true,
    });
  }, [focusId, ready]);

  return (
    <div className="absolute inset-0">
      <div ref={boxRef} className="h-full w-full" role="region" aria-label="3D map of Singapore" />
      {failed && (
        <div className="absolute inset-0 grid place-items-center bg-page/90 p-8 text-center">
          <p className="max-w-sm text-sm text-muted">
            The 3D map couldn&apos;t load in this browser. Your plan and place details still work.
          </p>
        </div>
      )}
    </div>
  );
}
