"use client";
// components/ChatPanel.js - the planner chat: greeting, trip option chips,
// example prompts, the conversation and the message bar.
import { useEffect, useRef, useState } from "react";
import { ArrowUp, MessageCircle, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Chip from "./Chip.js";
import Skyline from "./Skyline.js";
import { CATEGORIES } from "../lib/places.js";
import { BUDGETS, MAX_CHARS, MAX_DAYS, MIN_DAYS } from "../lib/inputChecks.js";

const DAY_CHOICES = Array.from({ length: MAX_DAYS - MIN_DAYS + 1 }, (_, i) => MIN_DAYS + i);

// Example prompts set the chips and send in one click.
export const EXAMPLES = [
  { text: "3 days, food and gardens", days: 3, interests: ["Food", "Nature"], budget: "Mid" },
  { text: "1 day, a first look at the city", days: 1, interests: ["Attractions", "Culture"], budget: "Mid" },
  { text: "Family weekend on a low budget", days: 2, interests: ["Nature", "Attractions"], budget: "Low" },
  { text: "5 days, a bit of everything", days: 5, interests: [...CATEGORIES], budget: "High" },
];

function Group({ legend, children }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold tracking-[0.2em] text-gold-light/80 uppercase">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export default function ChatPanel({ options, setOptions, messages, loading, notice, onSend, onExample, collapsed, onToggle }) {
  const [text, setText] = useState("");
  const scrollRef = useRef(null);

  // Keep the newest message in view (only once there are messages).
  useEffect(() => {
    const box = scrollRef.current;
    if (box && messages.length) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const toggleInterest = (name) =>
    setOptions((o) => ({
      ...o,
      interests: o.interests.includes(name) ? o.interests.filter((i) => i !== name) : [...o.interests, name],
    }));

  async function send(message) {
    if (await onSend(message)) setText("");
  }

  // Collapsed: a thin side bar; click anywhere on it to open the chat again.
  if (collapsed) {
    return (
      <section aria-label="Planner chat (closed)" className="gold-panel flex min-h-0 flex-col overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={onToggle}
          title="Open the chat"
          aria-label="Open the planner chat"
          className="flex flex-1 flex-col items-center gap-4 py-4 text-gold-light transition-colors hover:bg-raise/60"
        >
          <span className="gold-medallion grid h-9 w-9 place-items-center rounded-xl">
            <PanelLeftOpen size={18} aria-hidden="true" />
          </span>
          <MessageCircle size={18} className="text-gold-light/70" aria-hidden="true" />
          <span className="font-display text-sm font-bold tracking-[0.25em] [writing-mode:vertical-rl]">PLANNER CHAT</span>
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Planner chat" className="gold-panel flex min-h-0 flex-col overflow-hidden rounded-2xl">
      <button
        type="button"
        onClick={onToggle}
        title="Close the chat to the side"
        aria-label="Close the chat to a side bar"
        className="btn-obsidian absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full"
      >
        <PanelLeftClose size={16} aria-hidden="true" />
      </button>
      <div ref={scrollRef} className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
        <div>
          <Skyline className="-mx-6 -mt-6 mb-3 block h-28 w-[calc(100%+3rem)] text-gold-light/70" />
          <h1 className="font-display text-3xl font-bold leading-tight">
            <span className="text-ink">Welcome to </span>
            <span className="gold-foil-text">Singapore</span>
          </h1>
          <p className="mt-2 leading-relaxed text-muted">
            First time here? Pick your trip options or tap an example, and I&apos;ll map out your days.
          </p>
        </div>

        <div className="gold-divider" />
        <div className="space-y-4">
          <Group legend="How many days?">
            {DAY_CHOICES.map((d) => (
              <Chip key={d} type="radio" name="days" checked={options.days === d} onChange={() => setOptions((o) => ({ ...o, days: d }))}>
                {d} day{d > 1 ? "s" : ""}
              </Chip>
            ))}
          </Group>
          <Group legend="What do you enjoy?">
            {CATEGORIES.map((c) => (
              <Chip key={c} checked={options.interests.includes(c)} onChange={() => toggleInterest(c)}>
                {c}
              </Chip>
            ))}
          </Group>
          <Group legend="Budget">
            {BUDGETS.map((b) => (
              <Chip key={b} type="radio" name="budget" checked={options.budget === b} onChange={() => setOptions((o) => ({ ...o, budget: b }))}>
                {b}
              </Chip>
            ))}
          </Group>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-gold-light/80 uppercase">Or try one of these</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.text}
                type="button"
                disabled={loading}
                onClick={() => onExample(ex)}
                className="btn-obsidian rounded-xl px-3.5 py-2 text-left text-sm font-medium disabled:opacity-50"
              >
                {ex.text}
              </button>
            ))}
          </div>
        </div>

        <ol className="space-y-3" aria-live="polite">
          {messages.map((m, i) => (
            <li key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
              <p
                className={`max-w-[85%] leading-relaxed ${
                  m.role === "user"
                    ? "rounded-2xl rounded-br-md border border-gold/25 bg-raise px-4 py-2.5"
                    : m.error
                      ? "border-l-2 border-red-400 pl-3 text-red-200"
                      : "border-l-2 border-gold/70 pl-3"
                }`}
              >
                <span className="sr-only">{m.role === "user" ? "You said: " : "Planner said: "}</span>
                {m.text}
              </p>
            </li>
          ))}
          {loading && (
            <li className="flex">
              <p className="border-l-2 border-gold/40 pl-3 text-muted">Planning your days…</p>
            </li>
          )}
        </ol>
      </div>

      <div className="flex-none space-y-2 border-t border-line px-6 pb-3 pt-4">
        {notice && (
          <p role="alert" className="rounded-xl border border-amber-400/60 bg-amber-950/40 px-3 py-2 text-amber-100">
            {notice}
          </p>
        )}
        <button
          type="button"
          disabled={loading}
          onClick={() => send(text.trim() ? text : "Plan my trip using the options I picked.")}
          className="btn-gold w-full rounded-full py-3 text-sm font-semibold tracking-[0.2em] uppercase"
        >
          {loading ? "Planning…" : "Create plan"}
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
          className="flex items-center gap-2 rounded-full border border-gold/30 bg-board py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-gold-light"
        >
          <label htmlFor="message" className="sr-only">
            Message the planner
          </label>
          <input
            id="message"
            value={text}
            maxLength={MAX_CHARS + 50}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a detail, e.g. one slow day, lots of street food"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={loading}
            aria-label="Send"
            className="btn-obsidian grid h-8 w-8 place-items-center rounded-full disabled:opacity-50"
          >
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </form>
        <p className="flex justify-between gap-4 text-sm text-muted">
          <span>
            {text.length}/{MAX_CHARS}
          </span>
          <span>Sample plans from our checked place list. Check times and prices on official sites.</span>
        </p>
      </div>
    </section>
  );
}
