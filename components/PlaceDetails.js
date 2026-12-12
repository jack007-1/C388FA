"use client";
// components/PlaceDetails.js - slide-in panel over the map with one place's details.
// Hours, price, photo and website only show once the team has checked them.
import { useEffect, useRef } from "react";
import { Bookmark, BookmarkCheck, ExternalLink, MapPin, Plus, TrainFront, X } from "lucide-react";
import { CATEGORY_COLOURS } from "../lib/places.js";

// "gardensbythebay.com.sg" once, even when we read two of its pages.
function oneLinkPerSite(urls) {
  const seen = new Map();
  for (const url of urls) {
    const site = new URL(url).hostname.replace(/^www\./, "");
    if (!seen.has(site)) seen.set(site, { url, site });
  }
  return [...seen.values()];
}

function Fact({ label, value }) {
  return (
    <div className="rounded-xl border border-gold/20 bg-board/70 p-3">
      <dt className="text-xs font-semibold tracking-[0.2em] text-gold-light/70 uppercase">{label}</dt>
      <dd className="font-semibold">
        {value ?? <span className="font-normal text-muted">Not checked yet</span>}
      </dd>
    </div>
  );
}

export default function PlaceDetails({ place, onClose, saved, onToggleSave, onAddToPlan, inPlan }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!place) return;
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [place, onClose]);

  if (!place) return null;

  return (
    <aside
      key={place.id}
      aria-label={`${place.name} details`}
      className="slide-in absolute inset-y-0 right-0 z-20 flex w-[24rem] max-w-full flex-col overflow-y-auto border-l border-gold/30 bg-gradient-to-b from-[#15151b] to-[#0b0b0e] shadow-[-12px_0_32px_rgb(0_0_0/0.6)]"
    >
      <div className="flex items-start justify-between gap-3 p-5 pb-3">
        <div>
          <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-muted">
            <span className="h-2 w-2 rounded-full" style={{ background: CATEGORY_COLOURS[place.category] }} aria-hidden="true" />
            {place.category}
          </p>
          <h2 className="gold-engraved-text font-display text-3xl font-bold leading-tight">{place.name}</h2>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted">
            <MapPin size={14} aria-hidden="true" />
            {place.area}
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="btn-obsidian grid h-9 w-9 flex-none place-items-center rounded-full"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {place.photo && (
        <figure className="px-5">
          <img src={place.photo.src} alt={place.photo.alt} className="aspect-[4/3] w-full rounded-xl object-cover" />
          <figcaption className="mt-1 text-xs text-muted">{place.photo.credit}</figcaption>
        </figure>
      )}

      <div className="space-y-4 p-5">
        <p className="leading-relaxed">{place.description}</p>

        <p className="flex items-center gap-2">
          <TrainFront size={16} className="text-gold" aria-hidden="true" />
          <span>
            <span className="font-semibold">Nearest MRT:</span> {place.mrt}
            {!place.mrtChecked && <span className="text-muted"> (not checked yet)</span>}
          </span>
        </p>

        <dl className="grid gap-2">
          <Fact label="Opening hours" value={place.hours} />
          <Fact label="Entry price" value={place.price} />
        </dl>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={saved}
            className="btn-obsidian flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold aria-pressed:border-gold-light aria-pressed:text-gold-light"
          >
            {saved ? <BookmarkCheck size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
            {saved ? "Saved" : "Save"}
          </button>
          <button
            type="button"
            onClick={onAddToPlan}
            disabled={inPlan}
            className="btn-gold flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold"
          >
            <Plus size={16} aria-hidden="true" />
            {inPlan ? "In your plan" : "Add to plan"}
          </button>
          {place.website && (
            <a
              href={place.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-obsidian flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold"
            >
              Official page
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>

        {place.sources.length > 0 && (
          <p className="border-t border-gold/20 pt-3 text-sm text-muted">
            Checked on {place.checkedOn} from{" "}
            {oneLinkPerSite(place.sources).map(({ url, site }, i) => (
              <span key={url}>
                {i > 0 && ", "}
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-gold-light underline hover:text-white">
                  {site}
                </a>
              </span>
            ))}
            . Times and prices can change, so check before you go.
          </p>
        )}
      </div>
    </aside>
  );
}
