// lib/storage.js - saved places and plans, kept in this browser only (localStorage).
import { useCallback, useEffect, useState } from "react";

export const KEYS = {
  savedPlaces: "sg.savedPlaces", // [placeId]
  savedPlans: "sg.savedPlans", // [{ id, name, savedAt, plan, options, include }]
  current: "sg.currentPlan", // { plan, options, include, note? }
  pendingAdd: "sg.pendingAdd", // placeId to add when the Planner opens
  cardSpot: "sg.planCardSpot", // { x, y, minimised } where the plan card was left
  chatOpen: "sg.chatOpen", // false when the planner chat was closed to the side bar
};

const EVENT = "sg-storage";

export function readStored(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStored(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the app still works, it just won't remember.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

// Like useState, but kept in localStorage and shared between components.
export function useStored(key, fallback) {
  const [value, setValue] = useState(fallback);

  useEffect(() => {
    const load = () => setValue(readStored(key, fallback));
    load();
    const onOurs = (e) => e.detail === key && load();
    const onOtherTab = (e) => e.key === key && load();
    window.addEventListener(EVENT, onOurs);
    window.addEventListener("storage", onOtherTab);
    return () => {
      window.removeEventListener(EVENT, onOurs);
      window.removeEventListener("storage", onOtherTab);
    };
  }, [key]); // fallback is a constant at every call site

  const set = useCallback(
    (next) => writeStored(key, typeof next === "function" ? next(readStored(key, fallback)) : next),
    [key], // fallback is a constant at every call site
  );

  return [value, set];
}
