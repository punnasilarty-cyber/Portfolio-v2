"use client";

import { createContext, useContext, useEffect, useState } from "react";
import * as P from "../portfolio";
import EN from "../en.json";
import { mergeSite } from "../edit-utils";

// Built-in content; site.json saved by the editor on gh-pages goes on top after load.
// shortcut: the page shows the built-in text for a moment before saved edits arrive; build them in if that flash bothers.
export const defaults = mergeSite(
  {
    profile: P.profile, contacts: P.contacts, education: P.education, works: P.works, reports: P.reports,
    survey: P.survey, learning: P.learning, certificates: P.certificates, activities: P.activities,
    ui: P.ui, show: P.show, en: EN,
  },
  {}
);

const BASE = process.env.BASE_PATH || "";
/** site path → URL that works from any page; absolute links pass through */
export const asset = (p = "") => (/^(https?:|mailto:|data:|blob:)/.test(p) ? p : `${BASE}/${p.replace(/^\.?\//, "")}`);

const Ctx = createContext(defaults);
const EditCtx = createContext(null);
export const useSite = () => useContext(Ctx);
/** for the editor: the saved content, and a draft to show on the page while editing */
export const useSiteEdit = () => useContext(EditCtx);

export default function SiteProvider({ children }) {
  const [saved, setSaved] = useState(defaults);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    fetch(asset("site.json"), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSaved(mergeSite(defaults, d)))
      .catch(() => {});
  }, []);
  return (
    <EditCtx.Provider value={{ saved, setSaved, setPreview }}>
      <Ctx.Provider value={preview ?? saved}>{children}</Ctx.Provider>
    </EditCtx.Provider>
  );
}
