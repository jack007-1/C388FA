"use client";
// components/usePlaceActions.js - Save and "Add to plan" for Explore and Saved.
// Add to plan hands the place to the Planner, which fits it into the plan.
import { useRouter } from "next/navigation";
import { KEYS, useStored, writeStored } from "../lib/storage.js";

const NONE = [];

export default function usePlaceActions() {
  const router = useRouter();
  const [savedPlaces, setSavedPlaces] = useStored(KEYS.savedPlaces, NONE);
  const [current] = useStored(KEYS.current, null);

  return {
    savedPlaces,
    isSaved: (id) => savedPlaces.includes(id),
    toggleSave: (id) => setSavedPlaces((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])),
    inPlan: (id) => !!current?.plan?.days.some((d) => d.stops.some((s) => s.placeId === id)),
    addToPlan: (id) => {
      writeStored(KEYS.pendingAdd, id);
      router.push("/");
    },
  };
}
