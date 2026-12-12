"use client";
// app/page.js - Planner: chat on the left, 3D map with the plan on the right.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import ChatPanel from "../components/ChatPanel.js";
import ItineraryCard, { colourForDay } from "../components/ItineraryCard.js";
import Map3D from "../components/Map3D.js";
import PlaceDetails from "../components/PlaceDetails.js";
import { PLACES, getPlace } from "../lib/places.js";
import { checkMessage } from "../lib/inputChecks.js";
import { changedStops, planName } from "../lib/samplePlanner.js";
import { KEYS, readStored, useStored, writeStored } from "../lib/storage.js";

const DEFAULT_OPTIONS = { days: 3, interests: ["Food", "Nature"], budget: "Mid" };
const NONE = [];
const NO_CHANGES = new Set();

export default function PlannerPage() {
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [include, setInclude] = useState([]);
  const [plan, setPlan] = useState(null);
  const [chatOpen, setChatOpen] = useState(true);

  // remember whether the chat was closed to the side bar (read before paint, so it doesn't flash open)
  useLayoutEffect(() => {
    if (readStored(KEYS.chatOpen, true) === false) setChatOpen(false);
  }, []);
  function toggleChat() {
    setChatOpen((open) => {
      writeStored(KEYS.chatOpen, !open);
      return !open;
    });
  }
  const [active, setActive] = useState(0);
  const [changed, setChanged] = useState(NO_CHANGES);
  const [drawKey, setDrawKey] = useState("intro");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [openId, setOpenId] = useState(null);
  const [savedPlaces, setSavedPlaces] = useStored(KEYS.savedPlaces, NONE);
  const [savedPlans, setSavedPlans] = useStored(KEYS.savedPlans, NONE);
  const busy = useRef(false);

  // Sends one message to the planner. Takes explicit values so it also works right after loading.
  const send = useCallback(async ({ text, opts, inc, prev }) => {
    if (busy.current) return false;
    const problem = checkMessage(text);
    if (problem) {
      setNotice(problem);
      return false;
    }
    busy.current = true;
    setNotice("");
    setLoading(true);
    setMessages((m) => [...m, { role: "user", text }]);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, ...opts, include: inc }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.plan) throw new Error(data.error || "The planner couldn't make a plan. Try again.");

      const diff = prev ? changedStops(prev, data.plan) : NO_CHANGES;
      const firstChanged = prev ? data.plan.days.findIndex((d) => d.stops.some((s) => diff.has(`${d.day}:${s.placeId}`))) : -1;
      setPlan(data.plan);
      setOptions(opts);
      setInclude(inc);
      setChanged(diff);
      setActive(Math.max(0, firstChanged));
      setDrawKey(`plan-${Date.now()}`);
      writeStored(KEYS.current, { plan: data.plan, options: opts, include: inc });
      const extra = prev && diff.size ? " New or changed stops glow on the map." : "";
      setMessages((m) => [...m, { role: "assistant", text: data.reply + extra }]);
      return true;
    } catch (err) {
      const text = err instanceof TypeError ? "The planner can't be reached. Check your connection and try again." : err.message;
      setMessages((m) => [...m, { role: "assistant", text, error: true }]);
      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, []);

  // On open: bring back the last plan, and run any "Add to plan" from Explore or Saved.
  useEffect(() => {
    const current = readStored(KEYS.current, null);
    if (current?.plan) {
      setPlan(current.plan);
      setOptions(current.options ?? DEFAULT_OPTIONS);
      setInclude(current.include ?? []);
      setActive(0);
      setChanged(NO_CHANGES);
      setDrawKey(`load-${Date.now()}`);
      if (current.note) {
        setMessages([{ role: "assistant", text: current.note }]);
        writeStored(KEYS.current, { ...current, note: undefined });
      }
    }
    const pending = readStored(KEYS.pendingAdd, null);
    if (pending && getPlace(pending)) {
      writeStored(KEYS.pendingAdd, null);
      send({
        text: `Add ${getPlace(pending).name} to my plan.`,
        opts: current?.options ?? DEFAULT_OPTIONS,
        inc: [...new Set([...(current?.include ?? []), pending])],
        prev: current?.plan ?? null,
      });
    }
  }, [send]);

  const day = plan?.days[active];
  const stops = useMemo(
    () =>
      (day?.stops ?? [])
        .map((s) => getPlace(s.placeId) && { ...getPlace(s.placeId), key: `${day.day}:${s.placeId}` })
        .filter(Boolean),
    [day],
  );

  const inPlan = (id) => !!plan?.days.some((d) => d.stops.some((s) => s.placeId === id));
  const openPlace = openId ? getPlace(openId) : null;
  const planSaved = !!plan && savedPlans.some((p) => JSON.stringify(p.plan) === JSON.stringify(plan));

  const closeDetails = useCallback(() => setOpenId(null), []);

  function pickDay(i) {
    setActive(i);
    setDrawKey(`day-${i}-${Date.now()}`);
  }

  function addToPlan(id) {
    const inc = [...new Set([...include, id])];
    send({ text: `Add ${getPlace(id).name} to my plan.`, opts: options, inc, prev: plan });
    setOpenId(null);
  }

  function savePlan() {
    if (!plan || planSaved) return;
    setSavedPlans((list) => [
      { id: Date.now().toString(36), name: planName(plan), savedAt: new Date().toISOString(), plan, options, include },
      ...list,
    ]);
  }

  function toggleSavePlace(id) {
    setSavedPlaces((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  return (
    <div
      className={`grid h-full gap-5 p-5 ${
        chatOpen ? "grid-cols-[minmax(24rem,30rem)_minmax(0,1fr)]" : "grid-cols-[3.75rem_minmax(0,1fr)]"
      }`}
    >
      <ChatPanel
        collapsed={!chatOpen}
        onToggle={toggleChat}
        options={options}
        setOptions={setOptions}
        messages={messages}
        loading={loading}
        notice={notice}
        onSend={(text) => send({ text, opts: options, inc: include, prev: plan })}
        onExample={({ text, days, interests, budget }) =>
          send({ text, opts: { days, interests, budget }, inc: [], prev: plan })
        }
      />

      <section aria-label="Map and plan" className="gold-panel relative overflow-hidden rounded-2xl">
        <Map3D
          places={PLACES}
          stops={stops}
          colour={colourForDay(active)}
          changed={changed}
          drawKey={drawKey}
          focusId={openId}
          intro
          padding={plan ? { top: 20, right: 20, bottom: 20, left: 410 } : { top: 20, right: 20, bottom: 20, left: 20 }}
          onPinClick={setOpenId}
        />
        {plan && !openPlace && (
          <ItineraryCard
            plan={plan}
            active={active}
            onPickDay={pickDay}
            changed={changed}
            onOpenPlace={setOpenId}
            onSave={savePlan}
            isSaved={planSaved}
          />
        )}
        <PlaceDetails
          place={openPlace}
          onClose={closeDetails}
          saved={!!openId && savedPlaces.includes(openId)}
          onToggleSave={() => toggleSavePlace(openId)}
          onAddToPlan={() => addToPlan(openId)}
          inPlan={!!openId && inPlan(openId)}
        />
      </section>
    </div>
  );
}
