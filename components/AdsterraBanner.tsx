"use client";

import { useEffect, useRef, useState } from "react";

// Adsterra units for goldratetoday.online (all 8 Active in the dashboard
// as of 2026-12-03 after the resubmit; keys copied verbatim from each
// unit's GET CODE view):
//   320x50      32324038  306838a9ae14fcff9722fa26260950f9
//   728x90      32324039  d46cd89c266161aab10a1f81835bb22b
//   Social Bar  32324032  https://bauval.org/14/551f7a8944054ee232eec9866d4aa82d
//   Native      32324033  container-e029e6d95841e0041816742b0676fdcc
//   160x300     32324034  0b537a82533bc0fa6eb0944ba66bdc59
//   300x250     32324035  6a1b82098e2e43f5132c84e2d7b5ea52
//   160x600     32324036  ea3b6a98d47b3be0ff5bae0c901956bc
//   468x60      32324037  d2dd32b6c79a65772367650f92507b53
//
// All banner units share one global atOptions, so they must load strictly
// one after another (bannerQueue) — otherwise a later unit overwrites
// atOptions before an earlier script has read it. If a slot stays empty
// after 6s (blocked / no-fill) it collapses, so no bare "ADVERTISEMENT"
// label is left behind. Wide banners skip loading entirely on narrow
// screens (minWidth) so they can never overflow the page.

declare global {
  interface Window {
    atOptions?: Record<string, unknown>;
    __grtAdsterraLoaded?: Record<string, boolean>;
    __grtAdsterraNativeLoaded?: boolean;
    __grtAdsterraSocialBarLoaded?: boolean;
  }
}

let bannerQueue: Promise<void> = Promise.resolve();

function queueBannerAd(slot: HTMLElement | null, key: string, width: number, height: number) {
  bannerQueue = bannerQueue.then(
    () =>
      new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (!done) {
            done = true;
            resolve();
          }
        };
        window.atOptions = { key, format: "iframe", height, width, params: {} };
        const s = document.createElement("script");
        s.src = `https://bauval.org/22/${key}`;
        s.onload = finish;
        s.onerror = finish;
        window.setTimeout(finish, 8000);
        if (slot) slot.appendChild(s);
        else document.body.appendChild(s);
      })
  );
  return bannerQueue;
}

function collapseIfEmpty(slot: HTMLElement | null) {
  window.setTimeout(() => {
    if (!slot) return;
    const creative = slot.querySelector("iframe, ins, img");
    if (!creative) slot.classList.add("is-empty");
  }, 6000);
}

function AdsterraBanner({
  adKey,
  width,
  height,
  minWidth,
}: {
  adKey: string;
  width: number;
  height: number;
  minWidth?: number;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [tooNarrow, setTooNarrow] = useState(false);

  useEffect(() => {
    const slot = slotRef.current;
    collapseIfEmpty(slot);
    if (minWidth && window.innerWidth < minWidth) {
      setTooNarrow(true);
      return;
    }
    window.__grtAdsterraLoaded = window.__grtAdsterraLoaded || {};
    if (window.__grtAdsterraLoaded[adKey]) return;
    window.__grtAdsterraLoaded[adKey] = true;
    queueBannerAd(slot, adKey, width, height);
  }, [adKey, width, height, minWidth]);

  if (tooNarrow) return null;

  return (
    <div className="ad" ref={slotRef}>
      <div>ADVERTISEMENT</div>
    </div>
  );
}

export function AdsterraBanner320() {
  return <AdsterraBanner adKey="306838a9ae14fcff9722fa26260950f9" width={320} height={50} />;
}

export function AdsterraBanner728() {
  return <AdsterraBanner adKey="d46cd89c266161aab10a1f81835bb22b" width={728} height={90} minWidth={768} />;
}

export function AdsterraBanner468() {
  return <AdsterraBanner adKey="d2dd32b6c79a65772367650f92507b53" width={468} height={60} minWidth={500} />;
}

export function AdsterraBanner300() {
  return <AdsterraBanner adKey="6a1b82098e2e43f5132c84e2d7b5ea52" width={300} height={250} />;
}

export function AdsterraBanner160x300() {
  return <AdsterraBanner adKey="0b537a82533bc0fa6eb0944ba66bdc59" width={160} height={300} />;
}

export function AdsterraBanner160x600() {
  return <AdsterraBanner adKey="ea3b6a98d47b3be0ff5bae0c901956bc" width={160} height={600} />;
}

/** Adsterra Native Banner (dashboard unit 32324033). Renders into its own container. */
export function AdsterraNative() {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    // Native creatives render as plain divs inside the container, so the
    // collapse check looks for any child there instead of an iframe.
    window.setTimeout(() => {
      if (!slot) return;
      const container = slot.querySelector("#container-e029e6d95841e0041816742b0676fdcc");
      if (container && container.children.length === 0) slot.classList.add("is-empty");
    }, 6000);
    if (window.__grtAdsterraNativeLoaded) return;
    window.__grtAdsterraNativeLoaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.setAttribute("fetchpriority", "high");
    s.setAttribute("data-cfasync", "false");
    s.src = "https://bauval.org/21/e029e6d95841e0041816742b0676fdcc";
    if (slot) slot.appendChild(s);
  }, []);

  return (
    <div className="ad" ref={slotRef}>
      <div>ADVERTISEMENT</div>
      <div id="container-e029e6d95841e0041816742b0676fdcc" />
    </div>
  );
}

/** Adsterra Social Bar (dashboard unit 32324032). Overlay format — loads
 * site-wide once from the root layout; no visible slot. */
export function AdsterraSocialBar() {
  useEffect(() => {
    if (window.__grtAdsterraSocialBarLoaded) return;
    window.__grtAdsterraSocialBarLoaded = true;
    const s = document.createElement("script");
    s.setAttribute("data-cfasync", "false");
    s.src = "https://bauval.org/14/551f7a8944054ee232eec9866d4aa82d";
    document.body.appendChild(s);
  }, []);
  return null;
}
