"use client";
// components/ItineraryCard.js - day tabs and the stop list, floating over the page.
// Drag the grip (or use arrow keys) to move it anywhere on the screen; the - button minimises it.
// Where you leave it (and minimised or not) is remembered in this browser.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  GripHorizontal,
  Minus,
} from "lucide-react";
import { getPlace } from "../lib/places.js";
import { KEYS, readStored } from "../lib/storage.js";

export const DAY_COLOURS = [
  "#F2711C",
  "#1E8F7A",
  "#2D4A8A",
  "#B4307A",
  "#7A5AC8",
];
export const colourForDay = (i) => DAY_COLOURS[i % DAY_COLOURS.length];

const EDGE = 8; // keep at least this many px from the window edge
const STEP = 24; // arrow-key move

export default function ItineraryCard({
  plan,
  active,
  onPickDay,
  changed,
  onOpenPlace,
  onSave,
  isSaved,
}) {
  const day = plan.days[active];
  const colour = colourForDay(active);
  const cardRef = useRef(null);
  const dragRef = useRef(null);
  const homeRef = useRef({ x: 0, y: 0 });
  const [pos, setPos] = useState(null); // screen position; null until measured
  const [minimised, setMinimised] = useState(false);

  // keep the card inside the browser window
  const clamp = (x, y) => {
    const card = cardRef.current;
    if (!card) return { x, y };
    const maxX = Math.max(EDGE, window.innerWidth - card.offsetWidth - EDGE);
    const maxY = Math.max(EDGE, window.innerHeight - card.offsetHeight - EDGE);
    return {
      x: Math.min(Math.max(x, EDGE), maxX),
      y: Math.min(Math.max(y, EDGE), maxY),
    };
  };

  // start where you left it last time (saved in this browser), or 16px inside the map's top-left corner
  useLayoutEffect(() => {
    const box = cardRef.current?.parentElement?.getBoundingClientRect();
    if (!box) return;
    homeRef.current = { x: box.left + 16, y: box.top + 16 };
    const spot = readStored(KEYS.cardSpot, null);
    if (spot && Number.isFinite(spot.x) && Number.isFinite(spot.y)) {
      setMinimised(spot.minimised === true);
      setPos(clamp(spot.x, spot.y));
    } else {
      setPos(homeRef.current);
    }
  }, []);

  // remember the spot (and whether it is minimised) for next time
  useEffect(() => {
    if (!pos) return;
    try {
      window.localStorage.setItem(KEYS.cardSpot, JSON.stringify({ x: pos.x, y: pos.y, minimised }));
    } catch {
      // storage blocked: the card just won't remember
    }
  }, [pos, minimised]);

  // the card changes size (other day, minimised) and the window can be resized, so pull it back inside
  useEffect(() => {
    setPos((p) => (p ? clamp(p.x, p.y) : p));
  }, [active, plan, minimised]);
  useEffect(() => {
    const onResize = () => setPos((p) => (p ? clamp(p.x, p.y) : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const startDrag = (e) => {
    if (!pos) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
  };
  const moveDrag = (e) => {
    const d = dragRef.current;
    if (d) setPos(clamp(d.ox + e.clientX - d.sx, d.oy + e.clientY - d.sy));
  };
  const endDrag = () => {
    dragRef.current = null;
  };
  const moveByKey = (e) => {
    const keys = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    };
    if (e.key === "Home") {
      e.preventDefault();
      setPos(clamp(homeRef.current.x, homeRef.current.y));
    } else if (keys[e.key]) {
      e.preventDefault();
      setPos((p) => clamp(p.x + keys[e.key][0], p.y + keys[e.key][1]));
    }
  };

  return (
    <section
      ref={cardRef}
      aria-label="Your plan"
      style={pos ? { left: pos.x, top: pos.y } : undefined}
      className={`z-40 flex max-h-[calc(100vh-1rem)] flex-col gold-panel rounded-2xl ${
        pos ? "fixed" : "absolute left-4 top-4"
      } ${minimised ? "w-[18rem]" : "w-[24rem]"}`}
    >
      <div className="flex flex-none items-center">
        <button
          type="button"
          title="Drag to move"
          aria-label="Move the plan card. Drag it, or use the arrow keys. Home puts it back."
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={moveByKey}
          className="flex h-7 flex-1 cursor-grab touch-none items-center justify-center rounded-tl-2xl text-gold-light/50 transition-colors hover:bg-raise/60 hover:text-gold-light active:cursor-grabbing"
        >
          <GripHorizontal size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          title={minimised ? "Show the plan" : "Minimise"}
          aria-label={
            minimised ? "Show the full plan" : "Minimise the plan card"
          }
          aria-expanded={!minimised}
          onClick={() => setMinimised((m) => !m)}
          className="grid h-7 w-9 flex-none place-items-center rounded-tr-2xl text-gold-light/70 transition-colors hover:bg-raise/60 hover:text-gold-light"
        >
          {minimised ? (
            <ChevronDown size={18} aria-hidden="true" />
          ) : (
            <Minus size={18} aria-hidden="true" />
          )}
        </button>
      </div>

      {minimised ? (
        <p className="truncate px-4 pb-3 text-sm">
          <span className="font-semibold text-gold-light">Day {day.day}: </span>
          {day.title}
        </p>
      ) : (
        <>
          <div className="flex-none space-y-3 px-4 pb-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <div
                className="flex flex-wrap gap-1"
                role="group"
                aria-label="Choose a day"
              >
                {plan.days.map((d, i) => (
                  <button
                    key={d.day}
                    type="button"
                    aria-pressed={i === active}
                    onClick={() => onPickDay(i)}
                    className="rounded-full border border-gold/30 px-3 py-0.5 text-sm font-semibold text-muted transition-colors hover:border-gold-light hover:text-gold-light aria-pressed:border-gold-light aria-pressed:bg-gold aria-pressed:text-gold-ink"
                  >
                    Day {d.day}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onSave}
                disabled={isSaved}
                className="btn-obsidian flex flex-none items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold disabled:border-transparent disabled:text-muted"
              >
                {isSaved ? (
                  <BookmarkCheck size={16} aria-hidden="true" />
                ) : (
                  <Bookmark size={16} aria-hidden="true" />
                )}
                {isSaved ? "Saved" : "Save plan"}
              </button>
            </div>
            <div>
              <h2 className="gold-engraved-text font-display text-2xl font-bold leading-tight">
                {day.title}
              </h2>
              <p className="text-sm text-muted">
                Day {day.day} of {plan.days.length}, {day.stops.length} stop
                {day.stops.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {/* departure board: one row per stop */}
          <div
            className="grid flex-none grid-cols-[3.25rem_1fr] gap-3 border-y border-gold/20 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-gold-light/70 uppercase"
            aria-hidden="true"
          >
            <span>Time</span>
            <span>Stop</span>
          </div>
          <ol className="min-h-0 overflow-y-auto">
            {day.stops.map((s, i) => {
              const place = getPlace(s.placeId);
              if (!place) return null;
              const glow = changed?.has(`${day.day}:${s.placeId}`);
              return (
                <li
                  key={`${active}-${s.placeId}`}
                  className="border-b border-gold/10 last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPlace(s.placeId)}
                    className={`grid w-full grid-cols-[3.25rem_1fr] gap-3 px-4 py-2.5 text-left transition-colors hover:bg-raise ${glow ? "row-glow" : ""}`}
                  >
                    <time className="gold-engraved-text text-lg font-semibold tabular-nums leading-6">
                      {s.time}
                    </time>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          style={{ background: colour }}
                          className="grid h-5 w-5 flex-none place-items-center rounded-full text-xs font-bold text-white"
                        >
                          {i + 1}
                        </span>
                        <span className="truncate font-semibold leading-6">
                          {place.name}
                        </span>
                        {glow && (
                          <span className="rounded-full bg-gold px-2 text-xs font-bold text-gold-ink">
                            New
                          </span>
                        )}
                      </span>
                      <span className="block text-sm text-muted">
                        {place.area}. {s.why}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}
