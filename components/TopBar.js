"use client";
// components/TopBar.js - app name and the Planner / Explore / Saved tabs (obsidian bar, gold medallion and underline).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Compass, MessageCircle, Plane } from "lucide-react";

const TABS = [
  { href: "/", label: "Planner", Icon: MessageCircle },
  { href: "/explore", label: "Explore", Icon: Compass },
  { href: "/saved", label: "Saved", Icon: Bookmark },
];

export default function TopBar() {
  const path = usePathname();
  return (
    <header className="relative z-30 flex flex-none items-center gap-10 border-b border-gold/15 bg-board/90 px-6 py-3 backdrop-blur-xl">
      <p className="flex items-center gap-3">
        <span aria-hidden="true" className="gold-medallion grid h-10 w-10 place-items-center rounded-xl text-gold-light">
          <Plane size={19} strokeWidth={1.8} />
        </span>
        <span className="flex flex-col">
          <span className="gold-engraved-text font-display text-xl font-bold tracking-[0.18em]">SG FIRST-TIMER</span>
          <span className="-mt-0.5 text-[0.7rem] tracking-[0.3em] text-gold-light/60">YOUR FIRST TRIP TO SINGAPORE</span>
        </span>
      </p>
      <nav aria-label="Main">
        <ul className="flex gap-7">
          {TABS.map(({ href, label, Icon }) => {
            const active = path === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-2 py-2 text-sm font-medium tracking-wide transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:bg-gold after:transition-all after:duration-300 ${
                    active ? "text-gold-light after:w-full" : "text-muted after:w-0 hover:text-gold-light hover:after:w-full"
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <p className="ml-auto flex items-center gap-2 rounded-full border border-gold/35 bg-raise/60 px-3.5 py-1 text-xs tracking-wide text-gold-light">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold-light shadow-[0_0_8px_#f7e7a9]" />
        Sample plans, AI not connected yet
      </p>
    </header>
  );
}
