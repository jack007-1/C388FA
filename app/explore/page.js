"use client";
// app/explore/page.js - search and filter our places; the 3D map shows the matches.
import { useCallback, useMemo, useState } from "react";
import { Search } from "lucide-react";
import Chip from "../../components/Chip.js";
import Map3D from "../../components/Map3D.js";
import PlaceCard from "../../components/PlaceCard.js";
import PlaceDetails from "../../components/PlaceDetails.js";
import usePlaceActions from "../../components/usePlaceActions.js";
import { CATEGORIES, PLACES, getPlace } from "../../lib/places.js";

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [hoverId, setHoverId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const actions = usePlaceActions();
  const closeDetails = useCallback(() => setOpenId(null), []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLACES.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!q || [p.name, p.area, p.category, p.description].some((t) => t.toLowerCase().includes(q))),
    );
  }, [query, category]);

  return (
    <div className="grid h-full grid-cols-[minmax(24rem,30rem)_minmax(0,1fr)] gap-5 p-5">
      <section aria-label="Find places" className="gold-panel flex min-h-0 flex-col overflow-hidden rounded-2xl">
        <div className="flex-none space-y-3 border-b border-gold/20 p-5">
          <h1 className="font-display text-3xl font-bold leading-tight">
            <span className="text-ink">Explore </span>
            <span className="gold-foil-text">Singapore</span>
          </h1>
          <label className="flex items-center gap-2 rounded-full border border-gold/30 bg-board px-4 py-2 transition-colors focus-within:border-gold-light">
            <Search size={16} className="text-gold-light/70" aria-hidden="true" />
            <span className="sr-only">Search places</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search places, areas or food"
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
            />
          </label>
          <fieldset>
            <legend className="sr-only">Category</legend>
            <div className="flex flex-wrap gap-2">
              {["All", ...CATEGORIES].map((c) => (
                <Chip key={c} type="radio" name="category" checked={category === c} onChange={() => setCategory(c)}>
                  {c}
                </Chip>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-light/70 uppercase" aria-live="polite">
            {matches.length} place{matches.length === 1 ? "" : "s"}
          </p>
          {matches.length === 0 ? (
            <p className="rounded-xl border border-dashed border-gold/30 p-4 text-muted">No places match. Try another word or pick All.</p>
          ) : (
            <ul className="space-y-2">
              {matches.map((p) => (
                <PlaceCard key={p.id} place={p} selected={openId === p.id} onHover={setHoverId} onOpen={setOpenId} />
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-label="Map" className="gold-panel relative overflow-hidden rounded-2xl">
        <Map3D places={matches} drawKey={`${category}|${query}`} hoverId={hoverId} focusId={openId} onPinClick={setOpenId} />
        <PlaceDetails
          place={openId ? getPlace(openId) : null}
          onClose={closeDetails}
          saved={!!openId && actions.isSaved(openId)}
          onToggleSave={() => actions.toggleSave(openId)}
          onAddToPlan={() => actions.addToPlan(openId)}
          inPlan={!!openId && actions.inPlan(openId)}
        />
      </section>
    </div>
  );
}
