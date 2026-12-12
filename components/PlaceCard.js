"use client";
// components/PlaceCard.js - one place in the Explore / Saved lists.
// Hovering lifts its pin on the map; clicking opens Place details.
import { MapPin } from "lucide-react";
import { CATEGORY_COLOURS } from "../lib/places.js";

export default function PlaceCard({ place, selected, onHover, onOpen, action }) {
  const colour = CATEGORY_COLOURS[place.category];
  return (
    <li
      onMouseEnter={() => onHover(place.id)}
      onMouseLeave={() => onHover(null)}
      className={`flex items-stretch rounded-xl border bg-board/60 transition-colors ${selected ? "border-gold-light shadow-[0_0_20px_rgb(212_175_55/0.18)]" : "border-gold/20 hover:border-gold/60"}`}
    >
      <button
        type="button"
        onClick={() => onOpen(place.id)}
        onFocus={() => onHover(place.id)}
        onBlur={() => onHover(null)}
        className="flex min-w-0 flex-1 gap-3 p-3 text-left"
      >
        <span aria-hidden="true" className="mt-1.5 h-3 w-3 flex-none rounded-full" style={{ background: colour }} />
        <span className="min-w-0">
          <span className="block font-semibold leading-tight">{place.name}</span>
          <span className="flex items-center gap-1 text-sm font-medium text-muted">
            <MapPin size={12} aria-hidden="true" />
            {place.area}
            <span aria-hidden="true" className="px-1 text-gold/50">|</span>
            {place.category}
          </span>
          <span className="mt-1 block text-sm text-muted">{place.description}</span>
        </span>
      </button>
      {action}
    </li>
  );
}
