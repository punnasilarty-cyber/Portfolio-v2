"use client";

import { IconHome, IconPhoto, IconMail } from "@tabler/icons-react";
import Logo from "./Logo";
import { useLang } from "./Lang";

const links = [
  ["หน้าแรก", "./", IconHome],
  ["ผลงาน", "./#works", IconPhoto],
  ["ติดต่อ", "./#contact", IconMail],
];

export default function Nav() {
  const { t, lang, toggle } = useLang();
  return (
    <>
      <nav aria-label="Main" className="max-w-7xl fixed top-4 mx-auto inset-x-0 z-50 w-[95%]">
        <div className="flex items-center justify-between lg:justify-start gap-4 rounded-md px-4 py-3 bg-neutral-950/70 backdrop-blur-md">
          <a className="flex space-x-2 items-center text-sm px-2 py-1" href="./">
            <Logo />
            <span className="text-white font-bold">Punnasin</span>
          </a>
          <div className="hidden lg:flex items-center gap-1.5">
            {links.map(([label, h]) => (
              <a key={h} href={h} className="text-sm px-4 py-2 rounded-md text-white hover:bg-neutral-800 transition">{t(label)}</a>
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
              <a href={h} className="flex flex-col items-center gap-0.5 py-1.5 text-zinc-300 active:scale-95">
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
