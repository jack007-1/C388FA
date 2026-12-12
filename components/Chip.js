// components/Chip.js - a gold-rimmed toggle for a radio or checkbox
// (the real input stays for keyboard + screen readers). Selected = solid gold.
export default function Chip({ type = "checkbox", name, checked, onChange, children }) {
  return (
    <label className="cursor-pointer">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-board/70 px-3.5 py-1.5 text-sm font-medium text-ink transition-colors hover:border-gold-light/80 peer-checked:border-gold-light peer-checked:bg-gold peer-checked:font-semibold peer-checked:text-gold-ink peer-checked:shadow-[0_0_18px_rgb(212_175_55/0.3)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#8ab4ff]">
        {checked && <span aria-hidden="true">✓</span>}
        {children}
      </span>
    </label>
  );
}
