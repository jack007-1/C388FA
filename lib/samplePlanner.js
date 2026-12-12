// lib/samplePlanner.js - a fixed, rule-based planner used until the LLM is connected.
// It only uses places from lib/places.js and never invents prices or hours.
import { PLACES, ZONES } from "./places.js";

const TIMES = ["09:30", "12:00", "14:30", "18:30", "20:00"];
const MAX_STOPS = 4;

// days: 1-5, interests: categories, include: place ids the user asked to add.
export function planTrip({ days, interests = [], include = [] }) {
  const liked = new Set(interests);

  // Score each zone by how many of its places match the interests.
  // (Added places don't change the zones, so adding one only changes that one stop.)
  const chosen = ZONES.map((zone, order) => {
    const places = PLACES.filter((p) => p.zone === zone.id);
    const score = places.filter((p) => liked.has(p.category)).length;
    return { ...zone, order, places, score };
  })
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, days);

  const planDays = chosen.map((zone, i) => ({
    day: i + 1,
    title: zone.name,
    stops: zone.places.slice(0, MAX_STOPS).map((p) => ({
      placeId: p.id,
      why: liked.has(p.category) ? `Matches your interest in ${p.category.toLowerCase()}.` : `On the way in ${p.area}.`,
    })),
  }));

  // Any asked-for place not in the plan yet goes on the day with the fewest stops.
  for (const id of include) {
    if (planDays.some((d) => d.stops.some((s) => s.placeId === id))) continue;
    const target = planDays.reduce((a, b) => (b.stops.length < a.stops.length ? b : a));
    target.stops.push({ placeId: id, why: "You asked to add this place." });
  }

  for (const d of planDays) {
    d.stops = d.stops.map((s, i) => ({ time: TIMES[i] ?? TIMES.at(-1), ...s }));
  }

  return {
    summary: `A ${days}-day sample plan built from our checked place list.`,
    days: planDays,
  };
}

// A short chat reply describing the plan.
export function describePlan(plan) {
  const parts = plan.days.map((d) => `Day ${d.day}: ${d.title}`);
  return `Here's your ${plan.days.length}-day plan. ${parts.join("; ")}. Tap a stop or pin for details.`;
}

// Stops that are new in `next` compared with `prev`, as "day:placeId" keys.
export function changedStops(prev, next) {
  const before = new Set((prev?.days ?? []).flatMap((d) => d.stops.map((s) => `${d.day}:${s.placeId}`)));
  const changed = new Set();
  for (const d of next.days) {
    for (const s of d.stops) {
      const key = `${d.day}:${s.placeId}`;
      if (!before.has(key)) changed.add(key);
    }
  }
  return changed;
}

// Name for a saved plan, e.g. "3 days: Marina Bay and more".
export function planName(plan) {
  const n = plan.days.length;
  return `${n} day${n > 1 ? "s" : ""}: ${plan.days[0]?.title ?? "Singapore"}${n > 1 ? " and more" : ""}`;
}
