// Pure helpers for the editor (tested in test/edit.test.mjs).

/** copy of o with the value at path replaced */
export const setIn = (o, [k, ...rest], v) => {
  if (k === undefined) return v;
  const c = Array.isArray(o) ? [...o] : { ...o };
  c[k] = setIn(o?.[k], rest, v);
  return c;
};

export const getIn = (o, path) => path.reduce((x, k) => x?.[k], o);

/** an empty item shaped like the example, for "add" */
export const blank = (x) =>
  typeof x === "string" ? "" : typeof x === "number" ? 0 : typeof x === "boolean" ? false
  : Array.isArray(x) ? [] : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, blank(v)])) : "";

const uses = (o, s) => (typeof o === "string" ? (o === s ? 1 : 0) : o && typeof o === "object" ? Object.values(o).reduce((n, v) => n + uses(v, s), 0) : 0);

/** change a Thai text and carry its English translation (keyed by the Thai) to the new text */
export function editText(draft, path, next) {
  const prev = getIn(draft, path);
  const d = setIn(draft, path, next);
  const en = { ...d.en };
  if (prev in en && !(next in en)) {
    en[next] = en[prev];
    const { en: _, ...rest } = d;
    if (!uses(rest, prev)) delete en[prev];
  }
  return { ...d, en };
}

const entry = { title: "", date: "", place: "", role: "", summary: "", learned: "", link: "", image: "", more: [] };

/** every field an item of each list can have, so the editor always offers all of them */
export const TEMPLATE = {
  contacts: { name: "", value: "", href: "" },
  education: { level: "", school: "", period: "", program: "", why: "", motto: "", website: "", logo: "", current: false },
  works: { title: "", kind: "", date: "", place: "", role: "", summary: "", learned: "", link: "", image: "", more: [], ratio: 1.5 },
  reports: { title: "", summary: "", pdf: "", docx: "", pages: [] },
  certificates: entry,
  activities: entry,
};

/** built-in content with what was saved on top; saved files from older versions keep working */
export function mergeSite(defaults, saved) {
  const d = { ...defaults, ...saved };
  for (const k of ["profile", "ui", "show", "survey", "learning", "en"]) d[k] = { ...defaults[k], ...saved?.[k] };
  for (const [k, shape] of Object.entries(TEMPLATE)) d[k] = (d[k] ?? []).map((item) => ({ ...shape, ...item }));
  return d;
}

/** replace every string found in map (freshly uploaded files are not on the host yet) */
export const swapStrings = (o, map) =>
  typeof o === "string" ? (map[o] ?? o)
  : Array.isArray(o) ? o.map((v) => swapStrings(v, map))
  : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, swapStrings(v, map)]))
  : o;
