"use client";

import { createContext, useContext, useEffect, useState } from "react";
import * as P from "../portfolio";
import EN from "../en.json";

// Built-in content; site.json saved by the editor on gh-pages replaces it after load.
// shortcut: the page shows the built-in text for a moment before saved edits arrive; build them in if that flash bothers.
export const defaults = {
  profile: P.profile, contacts: P.contacts, education: P.education, works: P.works,
  reports: P.reports, survey: P.survey, learning: P.learning, certificates: P.certificates, activities: P.activities, en: EN,
};

const BASE = process.env.BASE_PATH || "";
/** site path → URL that works from any page; absolute links pass through */
export const asset = (p = "") => (/^(https?:|mailto:|data:|blob:)/.test(p) ? p : `${BASE}/${p.replace(/^\.?\//, "")}`);

const Ctx = createContext(defaults);
export const useSite = () => useContext(Ctx);

export default function SiteProvider({ children }) {
  const [site, setSite] = useState(defaults);
  useEffect(() => {
    fetch(asset("site.json"), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSite({ ...defaults, ...d }))
      .catch(() => {});
  }, []);
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}
