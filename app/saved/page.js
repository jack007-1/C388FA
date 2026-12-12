"use client";
// app/saved/page.js - saved places and saved plans (kept in this browser only).
import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import ArrivalStamp from "../../components/ArrivalStamp.js";
import Map3D from "../../components/Map3D.js";
import PlaceCard from "../../components/PlaceCard.js";
import PlaceDetails from "../../components/PlaceDetails.js";
import usePlaceActions from "../../components/usePlaceActions.js";
import { getPlace } from "../../lib/places.js";
import { KEYS, useStored, writeStored } from "../../lib/storage.js";

const NONE = [];

export default function SavedPage() {
  const router = useRouter();
  const [tab, setTab] = useState("places");
  const [hoverId, setHoverId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [pickedPlan, setPickedPlan] = useState(null);
  const [savedPlans, setSavedPlans] = useStored(KEYS.savedPlans, NONE);
  const actions = usePlaceActions();
  const closeDetails = useCallback(() => setOpenId(null), []);

  const places = useMemo(() => actions.savedPlaces.map(getPlace).filter(Boolean), [actions.savedPlaces]);
  const shownPlan = savedPlans.find((p) => p.id === pickedPlan) ?? savedPlans[0];
  const planPlaces = useMemo(
    () => [...new Set((shownPlan?.plan.days ?? []).flatMap((d) => d.stops.map((s) => s.placeId)))].map(getPlace).filter(Boolean),
    [shownPlan],
  );
  const mapPlaces = tab === "places" ? places : planPlaces;

  function openPlan(saved) {
    writeStored(KEYS.current, {
      plan: saved.plan,
      options: saved.options,
      include: saved.include ?? [],
      note: `Loaded your saved plan "${saved.name}".`,
    });
    router.push("/");
  }

  const tabButton = (id, label, count) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      className="rounded-full border border-gold/30 px-3.5 py-1 text-sm font-semibold text-muted hover:text-gold-light aria-selected:border-gold-light aria-selected:bg-gold aria-selected:text-gold-ink"
    >
      {label} ({count})
    </button>
  );

  return (
    <div className="grid h-full grid-cols-[minmax(24rem,30rem)_minmax(0,1fr)] gap-5 p-5">
      <section aria-label="Saved" className="gold-panel flex min-h-0 flex-col overflow-hidden rounded-2xl">
        <div className="flex-none space-y-3 border-b border-gold/20 p-5">
          <h1 className="gold-foil-text font-display text-3xl font-bold leading-tight">Saved</h1>
          <div role="tablist" className="flex gap-1">
            {tabButton("places", "Places", places.length)}
            {tabButton("plans", "Plans", savedPlans.length)}
          </div>
          <p className="text-sm text-muted">Kept in this browser only.</p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5" role="tabpanel">
          {tab === "places" &&
            (places.length === 0 ? (
              <p className="rounded-xl border border-dashed border-gold/30 p-4 text-muted">No saved places yet. Open a place in Explore or on the map and press Save.</p>
            ) : (
              <ul className="space-y-2">
                {places.map((p) => (
                  <PlaceCard
                    key={p.id}
                    place={p}
                    selected={openId === p.id}
                    onHover={setHoverId}
                    onOpen={setOpenId}
                    action={
                      <button
                        type="button"
                        onClick={() => actions.toggleSave(p.id)}
                        aria-label={`Remove ${p.name} from saved`}
                        className="grid w-11 flex-none place-items-center rounded-r-xl text-muted hover:bg-raise hover:text-red-300"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    }
                  />
                ))}
              </ul>
            ))}

          {tab === "plans" &&
            (savedPlans.length === 0 ? (
              <p className="rounded-xl border border-dashed border-gold/30 p-4 text-muted">No saved plans yet. Make a plan in the Planner and press Save plan.</p>
            ) : (
              <ul className="space-y-2">
                {savedPlans.map((saved) => (
                  <li
                    key={saved.id}
                    onMouseEnter={() => setPickedPlan(saved.id)}
                    className={`rounded-xl border bg-board/60 p-4 ${shownPlan?.id === saved.id ? "border-gold-light shadow-[0_0_20px_rgb(212_175_55/0.18)]" : "border-gold/20"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold leading-tight">{saved.name}</p>
                        <p className="mt-1 text-sm text-muted">{saved.plan.days.map((d) => d.title).join(", ")}</p>
                      </div>
                      <ArrivalStamp date={saved.savedAt} />
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => openPlan(saved)}
                        className="btn-gold rounded-full px-4 py-1.5 text-sm font-semibold"
                      >
                        Open in Planner
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickedPlan(saved.id)}
                        className="btn-obsidian rounded-full px-4 py-1.5 text-sm font-semibold"
                      >
                        Show on map
                      </button>
                      <button
                        type="button"
                        onClick={() => setSavedPlans((list) => list.filter((p) => p.id !== saved.id))}
                        aria-label={`Delete ${saved.name}`}
                        className="ml-auto grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-raise hover:text-red-300"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ))}
        </div>
      </section>

      <section aria-label="Map" className="gold-panel relative overflow-hidden rounded-2xl">
        <Map3D
          places={mapPlaces}
          drawKey={`${tab}|${mapPlaces.map((p) => p.id).join(",")}`}
          hoverId={hoverId}
          focusId={openId}
          onPinClick={setOpenId}
        />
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
