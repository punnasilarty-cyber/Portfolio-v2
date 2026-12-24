"use client";

import { useEffect, useState } from "react";
import { useLang } from "./Lang";

// The old site's everyday motion without GSAP: scroll effects are CSS (globals.css), this file does the rest.
// As there, it plays even where the system asks for less motion; the footer checkbox stops it.
const calm = () => !!document.documentElement.dataset.calm;

/** the survey chart is hidden for now; true brings it back */
export const SHOW_SURVEY = false;
export const SHOW_LEARNING = false;

export const SECTIONS = [
  ["top", "หน้าแรก"], ["education", "ประวัติการศึกษา"], ["works", "ผลงาน"],
  ["survey", "ผลแบบสอบถาม"], ["learning", "เส้นทางการเรียนรู้"], ["contact", "ติดต่อ"],
].filter(([id]) => (SHOW_SURVEY || id !== "survey") && (SHOW_LEARNING || id !== "learning"));

/** id of the section being read: the last one whose top has passed the middle of the screen */
export function useSection() {
  const [now, setNow] = useState("top");
  useEffect(() => {
    const read = () => {
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let at = "top";
      for (const [id] of SECTIONS) {
        const el = document.getElementById(id);
        if (el && (end || el.getBoundingClientRect().top < window.innerHeight * 0.45)) at = id;
      }
      setNow(at);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  return now;
}

function Dots() {
  const { t } = useLang();
  const now = useSection();
  const [here, setHere] = useState(false);
  useEffect(() => setHere(!!document.getElementById("education")), []);
  if (!here) return null;
  return (
    <nav aria-label={t("ตำแหน่งในหน้า")} className="hidden md:flex fixed right-3 top-1/2 -translate-y-1/2 z-40 flex-col gap-1">
      {SECTIONS.map(([id, name]) => (
        <a key={id} href={`#${id}`} aria-label={t(name)} aria-current={now === id ? "true" : undefined} className="group relative grid size-5 place-items-center">
          <span className={`rounded-full transition-all duration-300 ${now === id ? "h-4 w-2 bg-cyan-300" : "size-2 bg-neutral-600 group-hover:bg-neutral-300"}`} />
          <span className="pointer-events-none absolute right-6 whitespace-nowrap rounded bg-neutral-900 px-2 py-1 text-xs text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">{t(name)}</span>
        </a>
      ))}
    </nav>
  );
}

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
      <Dots />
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
