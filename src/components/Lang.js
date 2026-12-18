"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useSite } from "./Site";

// Thai text is the key: anything without an English entry stays Thai.
const Ctx = createContext(null);
export const useLang = () => useContext(Ctx);

export default function LangProvider({ children }) {
  const [lang, setLang] = useState("th");
  useEffect(() => {
    try { if (localStorage.getItem("lang") === "en") setLang("en"); } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const toggle = () => {
    const next = lang === "th" ? "en" : "th";
    setLang(next);
    try { localStorage.setItem("lang", next); } catch {}
  };
  const EN = useSite().en;
  const en = lang === "en";
  const t = (s) => (en && EN[s]) || s;
  // พ.ศ. to ค.ศ. for English
  const years = (p) => (en ? p.replace(/25\d\d/g, (y) => y - 543).replace("คาดว่าจบ", "expected") : p);
  return <Ctx.Provider value={{ lang, toggle, t, years }}>{children}</Ctx.Provider>;
}
