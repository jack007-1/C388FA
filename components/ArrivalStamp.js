// components/ArrivalStamp.js - a passport-style arrival stamp for saved plans, dated the day the plan was saved.
// Capitals are on purpose here: that's how real passport stamps are printed.
import { Plane } from "lucide-react";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export default function ArrivalStamp({ date }) {
  const d = new Date(date);
  const label = Number.isNaN(d.getTime()) ? "" : `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  return (
    <span
      aria-label={`Saved on ${label}`}
      className="inline-flex -rotate-6 flex-col items-center rounded-md border-2 border-gold/80 bg-board/60 px-2.5 py-1.5 font-display leading-none text-gold-light outline outline-1 outline-offset-2 outline-gold/50 shadow-[0_0_18px_rgb(212_175_55/0.2)]"
    >
      <span className="flex items-center gap-1 text-[0.7rem] font-bold tracking-widest">
        <Plane size={10} aria-hidden="true" />
        SINGAPORE
      </span>
      <span className="mt-0.5 text-sm font-bold tracking-wider">ARRIVED</span>
      <span className="mt-0.5 text-[0.7rem] font-semibold tabular-nums tracking-wider">{label}</span>
    </span>
  );
}
