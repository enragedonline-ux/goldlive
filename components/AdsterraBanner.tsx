"use client";

import { useEffect, useRef } from "react";

// Adsterra Banner 320x50 for goldratetoday.online (dashboard unit 32324038,
// key 306838a9ae14fcff9722fa26260950f9). The only Active Adsterra unit for
// this site as of 2026-12-03 — the 728x90, Native, Social Bar, 300x250,
// 468x60, 160x300 and 160x600 units are Inactive (RESUBMIT) in the
// dashboard. Same atOptions pattern as the working 468x60 banner on
// goldratetoday.live. If the slot stays empty after 6s (blocked / no-fill)
// it collapses, so no bare "ADVERTISEMENT" label is left behind.

declare global {
  interface Window {
    atOptions?: Record<string, unknown>;
    __grtAdsterra320Loaded?: boolean;
  }
}

export function AdsterraBanner320() {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    window.setTimeout(() => {
      if (!slot) return;
      const creative = slot.querySelector("iframe, ins, img");
      if (!creative) slot.classList.add("is-empty");
    }, 6000);
    if (window.__grtAdsterra320Loaded) return;
    window.__grtAdsterra320Loaded = true;
    window.atOptions = {
      key: "306838a9ae14fcff9722fa26260950f9",
      format: "iframe",
      height: 50,
      width: 320,
      params: {},
    };
    const s = document.createElement("script");
    s.src = "https://bauval.org/22/306838a9ae14fcff9722fa26260950f9";
    if (slot) slot.appendChild(s);
  }, []);

  return (
    <div className="ad" ref={slotRef}>
      <div>ADVERTISEMENT</div>
    </div>
  );
}
