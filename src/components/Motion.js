"use client";

import { useEffect, useState } from "react";
import { useLang } from "./Lang";

// The old site's everyday motion without GSAP: scroll effects are CSS (globals.css), this file does the rest.
// As there, it plays even where the system asks for less motion; the footer checkbox stops it.
const calm = () => !!document.documentElement.dataset.calm;

/** progress bar, cards that tilt under the mouse, buttons that lean to it, and back-to-top */
export default function Motion() {
  const { t } = useLang();
  const [down, setDown] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem("calm")) document.documentElement.dataset.calm = "1"; } catch {}
    const scrolled = () => setDown(window.scrollY > 600);
    scrolled();
    window.addEventListener("scroll", scrolled, { passive: true });

    let held = null;
    const release = () => {
      if (held) { held.style.transform = ""; held.style.translate = ""; }
      held = null;
    };
    const moved = (e) => {
      if (e.pointerType !== "mouse" || calm()) return release();
      const el = e.target.closest?.(".glass, .mo-btn");
      if (el !== held) release();
      if (!el) return;
      held = el;
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (el.classList.contains("mo-btn")) {
        el.style.translate = `${(x - box.width / 2) * 0.22}px ${(y - box.height / 2) * 0.22}px`;
      } else {
        el.style.setProperty("--spot-x", `${x}px`);
        el.style.setProperty("--spot-y", `${y}px`);
        if (box.height < 600) el.style.transform = `perspective(900px) rotateX(${(0.5 - y / box.height) * 8}deg) rotateY(${(x / box.width - 0.5) * 8}deg) translateY(-4px)`;
      }
    };
    window.addEventListener("pointermove", moved, { passive: true });
    return () => {
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("pointermove", moved);
      release();
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="mo-progress" />
      {down && (
        <button type="button" aria-label={t("กลับขึ้นบนสุด")} onClick={() => window.scrollTo({ top: 0, behavior: calm() ? "instant" : "smooth" })}
          className="fixed right-4 bottom-20 lg:bottom-6 z-40 grid size-11 place-items-center rounded-full border border-white/15 bg-neutral-950/80 text-white hover:bg-neutral-800">
          ↑
        </button>
      )}
    </>
  );
}

export function CalmToggle() {
  const { t } = useLang();
  const [on, setOn] = useState(false);
  useEffect(() => { try { setOn(!!localStorage.getItem("calm")); } catch {} }, []);
  const set = (v) => {
    setOn(v);
    try { v ? localStorage.setItem("calm", "1") : localStorage.removeItem("calm"); } catch {}
    if (v) document.documentElement.dataset.calm = "1";
    else delete document.documentElement.dataset.calm;
  };
  return (
    <label className="mt-3 flex items-center gap-2 text-xs sm:text-sm">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /> {t("หยุดแอนิเมชัน")}
    </label>
  );
}
