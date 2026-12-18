"use client";

import { useEffect, useState } from "react";
import { IconHome, IconPhoto, IconMail } from "@tabler/icons-react";
import { useLang } from "./Lang";
import { asset } from "./Site";
import { useSection, SECTIONS } from "./Motion";

const links = [
  ["หน้าแรก", "", IconHome],
  ["ผลงาน", "#works", IconPhoto],
  ["ติดต่อ", "#contact", IconMail],
];

export default function Nav() {
  const { t, lang, toggle } = useLang();
  // the big name is on screen at the top: show the small one only once it has scrolled away
  const section = useSection();
  // the menu item that covers the section on screen
  const at = SECTIONS.findIndex(([id]) => id === section);
  const current = links.findLast(([, h]) => SECTIONS.findIndex(([id]) => id === (h.slice(1) || "top")) <= at)?.[1];
  const [past, setPast] = useState(false);
  useEffect(() => {
    const read = () => setPast(window.scrollY > 250);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  return (
    <>
      <nav aria-label="Main" className="max-w-7xl fixed top-4 mx-auto inset-x-0 z-50 w-[95%]">
        <div className="flex items-center justify-between lg:justify-start gap-4 rounded-md px-4 py-3 bg-neutral-950/70 backdrop-blur-md">
          <a className={`flex space-x-2 items-center text-sm px-2 py-1 transition duration-300 ${past ? "" : "invisible opacity-0 -translate-y-2"}`} href={asset()}>
            <span className="text-white font-bold">Punnasin</span>
          </a>
          <div className="hidden lg:flex items-center gap-1.5">
            {links.map(([label, h]) => (
              <a key={h} href={asset(h)} aria-current={h === current ? "true" : undefined} className={`text-sm px-4 py-2 rounded-md transition ${h === current ? "bg-neutral-800 text-cyan-300" : "text-white hover:bg-neutral-800"}`}>{t(label)}</a>
            ))}
          </div>
          <button type="button" onClick={toggle} aria-label={lang === "th" ? "Switch to English" : "เปลี่ยนเป็นภาษาไทย"} className="lg:ml-auto grid h-9 min-w-9 px-2 place-items-center rounded-full border border-white/10 bg-white/5 text-xs font-bold text-zinc-200 hover:bg-white/10">
            {lang === "th" ? "EN" : "ไทย"}
          </button>
        </div>
      </nav>
      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-800 bg-neutral-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <ul className="grid grid-cols-3 px-1 py-1.5">
          {links.map(([label, h, Icon]) => (
            <li key={h}>
              <a href={asset(h)} aria-current={h === current ? "true" : undefined} className={`flex flex-col items-center gap-0.5 py-1.5 active:scale-95 ${h === current ? "text-cyan-300" : "text-zinc-400"}`}>
                <Icon className="size-5" />
                <span className="text-[10px] font-medium">{t(label)}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
