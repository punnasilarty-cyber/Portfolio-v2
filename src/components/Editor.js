"use client";

import { useEffect, useRef, useState } from "react";
import { IconArrowUp, IconArrowDown, IconTrash, IconPlus, IconUpload, IconLock, IconEyeOff, IconChevronRight } from "@tabler/icons-react";
import { defaults, asset, useSiteEdit } from "./Site";
import { setIn, blank, editText, mergeSite, swapStrings, TEMPLATE } from "../edit-utils";
import { seal, unseal } from "../vault";

// A floating window over the page: what you type shows on the page at once, saving writes to gh-pages.
const REPO = "punnasilarty-cyber/Portfolio-v2";
const BRANCH = "gh-pages";
const API = `https://api.github.com/repos/${REPO}`;
const VAULT = "vault.txt";

const TABS = [
  ["หน้าแรก", ["profile", "ui", "show"]],
  ["การศึกษา", ["education"]],
  ["ผลงาน", ["works"]],
  ["รายงาน", ["reports"]],
  ["กิจกรรม", ["activities"]],
  ["เกียรติบัตร", ["certificates"]],
  ["ติดต่อ", ["contacts"]],
  ["ที่ซ่อนอยู่", ["survey", "learning"]],
  ["สำรอง", []],
];
const LABEL = {
  profile: "โปรไฟล์", ui: "หัวข้อบนหน้าเว็บ", show: "เปิด/ซ่อนส่วนต่าง ๆ",
  heroLabel: "คำบนสุด", aboutTitle: "หัวข้อเกี่ยวกับฉัน", educationTitle: "หัวข้อการศึกษา", worksTitle: "หัวข้อผลงาน", worksSub: "คำอธิบายใต้หัวข้อผลงาน",
  activitiesTitle: "หัวข้อกิจกรรม", certificatesTitle: "หัวข้อเกียรติบัตร", contactTitle: "หัวข้อติดต่อ",
  name: "ชื่อ", thaiName: "ชื่อไทย (ไม่แสดงบนหน้าแรก)", intro: "คำแนะนำตัว", about: "เกี่ยวกับฉัน (ย่อหน้าละช่อง)",
  contacts: "ช่องทางติดต่อ", value: "ข้อความที่แสดง", href: "ลิงก์ (เว้นว่างได้)",
  education: "ประวัติการศึกษา", level: "ระดับชั้น", school: "โรงเรียน", period: "ปีการศึกษา", logo: "ตราโรงเรียน",
  website: "เว็บโรงเรียน", motto: "คำขวัญ", program: "สายการเรียน", why: "เหตุผลที่เลือก", current: "กำลังเรียนอยู่",
  works: "ผลงาน", title: "หัวข้อ", kind: "ประเภท", summary: "คำอธิบาย", date: "วันที่หรือปี", place: "สถานที่", role: "บทบาทของฉัน",
  learned: "สิ่งที่ได้เรียนรู้", link: "ลิงก์ดูของจริง", image: "รูปหลัก", more: "รูปเพิ่มเติม", ratio: "สัดส่วนรูป กว้าง/สูง",
  reports: "รายงาน", pdf: "ไฟล์ PDF", docx: "ไฟล์ Word", pages: "รูปแต่ละหน้า (สำหรับกดอ่าน)",
  survey: "แบบสอบถาม", note: "หมายเหตุ", items: "ข้อ", label: "หัวข้อ", mean: "ค่าเฉลี่ย",
  learning: "เส้นทางการเรียนรู้", interests: "สิ่งที่สนใจ", skills: "ทักษะ", proof: "หลักฐาน", goal: "เป้าหมาย",
  certificates: "เกียรติบัตร", activities: "กิจกรรม",
};
const SHOW_LABEL = { about: "เกี่ยวกับฉัน", education: "ประวัติการศึกษา", works: "ผลงาน IS2", survey: "กราฟแบบสอบถาม", learning: "เส้นทางการเรียนรู้" };
const FILES = { image: "image/*", more: "image/*", logo: "image/*", pages: "image/*", pdf: ".pdf", docx: ".docx" };
const thai = /[\u0E00-\u0E7F]/;

const input = "w-full rounded-md border border-white/20 bg-black/35 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400";
const small = "grid size-7 place-items-center rounded-md border border-neutral-700 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-30";
const btn = "rounded-md px-3 py-2 text-sm font-medium text-white transition disabled:opacity-50";

const toB64 = (blob) =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1]);
    r.onerror = no;
    r.readAsDataURL(blob);
  });
const fromB64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
const textB64 = (s) => toB64(new Blob([s]));

async function gh(token, path, init) {
  const r = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (r.status === 404 && !init) return null;
  if (!r.ok) throw new Error(r.status === 409 ? "มีการบันทึกจากที่อื่นหลังคุณเปิดหน้าต่างนี้ ดาวน์โหลดสำรองไว้ก่อน แล้วรีเฟรช" : `GitHub ${r.status}: ${(await r.json().catch(() => ({}))).message || ""}`);
  return r.json();
}
const filePath = (p) => `/contents/${p.split("/").map(encodeURIComponent).join("/")}`;
const readFile = (token, p) => gh(token, `${filePath(p)}?ref=${BRANCH}`);
/** sha is what we last saw: GitHub refuses the write if the file has changed since */
const writeFile = async (token, p, content, sha) =>
  (await gh(token, filePath(p), { method: "PUT", body: JSON.stringify({ message: `Web editor: ${p}`, content, branch: BRANCH, sha }) })).content?.sha;

/** photos are shrunk to 1600px JPEG, which also drops the location stored in them; other files go as they are */
async function prepare(file) {
  if (file.type !== "image/jpeg") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.88));
}

export default function Editor() {
  const site = useSiteEdit();
  const [asked, setAsked] = useState(false); // #edit in the address
  const [token, setToken] = useState(""); // memory only: a reload asks for the password again
  const [draft, setDraft] = useState(null);
  const [base, setBase] = useState(""); // what is saved, to know whether anything changed
  const [sha, setSha] = useState();
  const [previews, setPreviews] = useState({});
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(true);
  const [solid, setSolid] = useState(35); // how much of the page the window covers up, in %
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const dirty = !!draft && JSON.stringify(draft) !== base;

  useEffect(() => {
    const read = () => setAsked(location.hash === "#edit");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // the page shows the draft while editing
  const setPreview = site.setPreview;
  useEffect(() => {
    setPreview(draft ? swapStrings(draft, previews) : null);
  }, [draft, previews, setPreview]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function run(label, task) {
    setBusy(true);
    setStatus(label);
    try {
      setStatus((await task()) || "");
    } catch (e) {
      setStatus(e instanceof TypeError ? `เชื่อมต่อ GitHub ไม่ได้ (${e.message})` : e.message);
    }
    setBusy(false);
  }

  const enter = (value) =>
    run("กำลังเข้าสู่ระบบ…", async () => {
      const repo = await gh(value, "");
      if (!repo?.permissions?.push) throw new Error("token นี้ไม่มีสิทธิ์เขียน repo Portfolio-v2");
      const file = await readFile(value, "site.json");
      const now = file ? mergeSite(defaults, JSON.parse(fromB64(file.content))) : defaults;
      setSha(file?.sha);
      setDraft(now);
      setBase(JSON.stringify(now));
      setToken(value);
      setOpen(true);
    });

  const signIn = (user, password) =>
    run("กำลังเข้าสู่ระบบ…", async () => {
      const r = await fetch(`${asset(VAULT)}?t=${Date.now()}`);
      if (r.status === 404) throw new Error("ยังไม่ได้ตั้งรหัส กด “ตั้งค่าครั้งแรก” ก่อน");
      if (!r.ok) throw new Error("โหลดข้อมูลรหัสไม่ได้ ลองใหม่");
      await enter(await unseal(await r.text(), user, password));
    });

  const setUp = (value, user, password) =>
    run("กำลังตั้งรหัส…", async () => {
      // no minimum length, by the owner's choice; vault.txt is public, so a short password can be guessed offline
      const repo = await gh(value, "");
      if (!repo?.permissions?.push) throw new Error("token นี้ไม่มีสิทธิ์เขียน repo Portfolio-v2");
      await writeFile(value, VAULT, await textB64(await seal(value, user, password)), (await readFile(value, VAULT))?.sha);
      await enter(value);
      return "ตั้งรหัสแล้ว อีก 1–2 นาทีใช้ชื่อกับรหัสนี้เข้าได้ทุกเครื่อง";
    });

  function close() {
    if (dirty && !confirm("ยังไม่ได้บันทึก ออกแล้วสิ่งที่แก้จะหาย ออกเลยไหม?")) return;
    setToken("");
    setDraft(null);
    setStatus("");
    history.replaceState(null, "", location.pathname + location.search);
    setAsked(false);
  }

  const save = () =>
    run("กำลังบันทึก…", async () => {
      const next = draft;
      setSha(await writeFile(token, "site.json", await textB64(JSON.stringify(next, null, 2)), sha));
      setBase(JSON.stringify(next));
      site.setSaved(swapStrings(next, previews));
      return "บันทึกแล้ว คนอื่นจะเห็นในราว 1–2 นาที";
    });

  const upload = (path, files, ratioPath, append) =>
    run("กำลังอัปโหลด…", async () => {
      let i = 0;
      for (const file of files) {
        setStatus(`กำลังอัปโหลด ${++i}/${files.length}: ${file.name}`);
        if (file.size > 20 * 1024 * 1024) throw new Error(`${file.name} ใหญ่เกิน 20 MB`);
        const blob = await prepare(file);
        const p = `uploads/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "-")}`;
        await writeFile(token, p, await toB64(blob));
        const local = URL.createObjectURL(blob);
        setPreviews((m) => ({ ...m, [p]: local }));
        let ratio;
        if (ratioPath && file.type.startsWith("image/")) {
          const img = new Image();
          img.src = local;
          await img.decode();
          ratio = img.naturalWidth / img.naturalHeight;
        }
        setDraft((d) => {
          const next = setIn(d, path, append ? [...path.reduce((x, k) => x[k], d), p] : p);
          return ratio ? setIn(next, ratioPath, ratio) : next;
        });
      }
      return "อัปโหลดแล้ว อย่าลืมกดบันทึก";
    });

  function backup() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `portfolio-${new Date().toLocaleDateString("sv-SE")}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  const restore = (file) =>
    run("กำลังอ่านไฟล์สำรอง…", async () => {
      let data;
      try { data = JSON.parse(await file.text()); } catch {}
      if (!data?.profile || !Array.isArray(data.works)) throw new Error("ไฟล์นี้ไม่ใช่ไฟล์สำรองของเว็บนี้");
      setDraft(mergeSite(defaults, data));
      return "โหลดไฟล์สำรองแล้ว ตรวจดูบนหน้าเว็บ แล้วกดบันทึก";
    });

  if (!asked && !token) return null;
  if (!token || !draft) return <Login busy={busy} status={status} onSignIn={signIn} onSetUp={setUp} onClose={close} />;

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${btn} fixed bottom-20 left-4 z-[65] bg-indigo-500 shadow-xl lg:bottom-6`}>
        เปิดหน้าต่างแก้ไข{dirty ? " •" : ""}
      </button>
    );

  const ctx = { draft, setDraft, upload, busy, previews };
  return (
    <aside aria-label="หน้าต่างแก้ไข" style={{ background: `rgb(23 23 23 / ${solid}%)`, backdropFilter: `blur(${solid / 12}px)`, textShadow: "0 0 4px #000" }} className="fixed inset-x-0 bottom-0 top-[35%] z-[65] flex flex-col rounded-t-2xl border border-white/20 shadow-2xl sm:inset-y-3 sm:left-auto sm:right-3 sm:w-[26rem] sm:rounded-2xl">
      <header className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <h2 className="flex-1 font-bold text-white">แก้ไขเนื้อหา</h2>
        <button type="button" onClick={() => setOpen(false)} className={`${btn} flex items-center gap-1 bg-neutral-800 hover:bg-neutral-700`}><IconEyeOff className="size-4" /> ซ่อน ดูผล</button>
        <button type="button" disabled={busy} onClick={close} className={`${btn} bg-neutral-800 hover:bg-neutral-700`}>ออก</button>
      </header>
      <label className="flex items-center gap-3 border-b border-white/10 px-4 py-2 text-xs text-neutral-300">
        ความทึบ
        <input type="range" min={0} max={100} value={solid} onChange={(e) => setSolid(Number(e.target.value))} className="flex-1 accent-indigo-400" />
        <span className="w-9 text-right tabular-nums">{solid}%</span>
      </label>
      <div role="group" aria-label="เลือกสิ่งที่จะแก้" className="flex flex-wrap gap-1 border-b border-white/10 p-2">
        {TABS.map(([name], i) => (
          <button key={name} type="button" aria-pressed={tab === i} onClick={() => setTab(i)} className={`rounded-md px-2.5 py-1 text-xs ${tab === i ? "bg-indigo-500 text-white" : "text-neutral-400 hover:bg-neutral-800"}`}>{name}</button>
        ))}
      </div>
      <div key={tab} className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-3">
        {TABS[tab][1].map((k) => <Field key={k} k={k} value={draft[k]} path={[k]} ctx={ctx} top />)}
        {TABS[tab][0] === "สำรอง" && (
          <div className="space-y-3 text-sm text-neutral-300">
            <p>ดาวน์โหลดเนื้อหาทั้งหมดเก็บไว้ หรือกู้คืนจากไฟล์ที่เคยเก็บ (รูปและเอกสารยังอยู่บนเว็บ)</p>
            <button type="button" onClick={backup} className={`${btn} w-full bg-neutral-800 hover:bg-neutral-700`}>ดาวน์โหลดไฟล์สำรอง</button>
            <label className={`${btn} block w-full cursor-pointer bg-neutral-800 text-center hover:bg-neutral-700`}>
              กู้คืนจากไฟล์
              <input type="file" accept=".json" className="sr-only" onChange={(e) => { if (e.target.files[0]) restore(e.target.files[0]); e.target.value = ""; }} />
            </label>
          </div>
        )}
      </div>
      <footer className="border-t border-white/10 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <p role="status" className="mb-2 min-h-5 text-xs text-indigo-300">{status || (dirty ? "มีสิ่งที่ยังไม่บันทึก" : "")}</p>
        <div className="flex gap-2">
          <button type="button" disabled={busy || !dirty} onClick={() => confirm("ทิ้งการแก้ที่ยังไม่บันทึกทั้งหมด?") && setDraft(JSON.parse(base))} className={`${btn} bg-neutral-800 hover:bg-neutral-700`}>คืนค่าเดิม</button>
          <button type="button" disabled={busy || !dirty} onClick={save} className={`${btn} flex-1 bg-indigo-500 hover:bg-indigo-400`}>บันทึกขึ้นเว็บ</button>
        </div>
      </footer>
    </aside>
  );
}

function Login({ busy, status, onSignIn, onSetUp, onClose }) {
  const [first, setFirst] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);

  function submit(e) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const [user, password] = [String(d.get("username")), String(d.get("password"))];
    setError("");
    if (!first) return onSignIn(user, password);
    if (password !== d.get("confirm")) return setError("รหัสสองช่องไม่ตรงกัน");
    onSetUp(String(d.get("token")).trim(), user, password);
  }

  const field = (label, name, type, autoComplete) => (
    <label className="block text-sm text-neutral-300">
      {label}
      <input name={name} type={type} autoComplete={autoComplete} required className={`${input} mt-1`} />
    </label>
  );
  return (
    <dialog ref={ref} onClose={onClose} aria-label="เข้าสู่ระบบแก้ไขเว็บ" className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-neutral-700 bg-neutral-900 text-white backdrop:bg-black/70">
      <form key={String(first)} onSubmit={submit} className="space-y-3 p-6">
        <h2 className="flex items-center gap-2 font-bold"><IconLock className="size-5" /> {first ? "ตั้งค่าครั้งแรก" : "เข้าสู่ระบบแก้ไขเว็บ"}</h2>
        {first && (
          <>
            {field("GitHub token (ใช้ครั้งเดียว)", "token", "password", "off")}
            <a className="block text-xs text-indigo-300 hover:text-indigo-200" target="_blank" rel="noreferrer noopener" href="https://github.com/settings/personal-access-tokens/new">
              สร้าง token: เลือกเฉพาะ repo Portfolio-v2 สิทธิ์ Contents: Read and write →
            </a>
          </>
        )}
        {field("Username", "username", "text", "username")}
        {field(first ? "ตั้ง Password" : "Password", "password", "password", first ? "new-password" : "current-password")}
        {first && field("พิมพ์ Password อีกครั้ง", "confirm", "password", "new-password")}
        <p role="status" className="min-h-5 text-sm text-indigo-300">{error || status}</p>
        <div className="flex gap-2">
          <button type="submit" disabled={busy} className={`${btn} flex-1 bg-indigo-500 hover:bg-indigo-400`}>{first ? "ตั้งรหัสและเข้า" : "เข้าแก้ไข"}</button>
          <button type="button" onClick={() => ref.current.close()} className={`${btn} bg-neutral-800 hover:bg-neutral-700`}>ยกเลิก</button>
        </div>
        <button type="button" onClick={() => { setFirst(!first); setError(""); }} className="text-xs text-neutral-400 underline">
          {first ? "มีรหัสแล้ว กลับไปเข้าสู่ระบบ" : "ตั้งค่าครั้งแรก / ลืมรหัส"}
        </button>
      </form>
    </dialog>
  );
}

function Field({ k, value, path, ctx, fileKey, top }) {
  const { draft, setDraft, upload, busy, previews } = ctx;
  const label = path[0] === "show" && path.length > 1 ? SHOW_LABEL[k] || k : LABEL[k] || k;
  const set = (v) => setDraft((d) => setIn(d, path, v));

  if (Array.isArray(value)) return <List k={k} value={value} path={path} ctx={ctx} set={set} label={label} />;

  if (value && typeof value === "object") {
    const body = Object.entries(value).map(([kk, v]) => <Field key={kk} k={kk} value={v} path={[...path, kk]} ctx={ctx} />);
    return top ? (
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-indigo-300">{label}</h3>
        {body}
      </section>
    ) : (
      <div className="space-y-3">{body}</div>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm text-neutral-300">
        <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} /> {label}
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="block text-xs text-neutral-400">
        {label}
        <input type="number" step="any" value={value} onChange={(e) => set(e.target.value === "" ? "" : Number(e.target.value))} className={`${input} mt-1`} />
      </label>
    );
  }

  const text = value ?? "";
  const fk = fileKey || k;
  const accept = FILES[fk];
  const long = text.length > 45 || ["intro", "summary", "learned"].includes(k) || (path.includes("about") && typeof k === "number");
  const Box = long ? "textarea" : "input";
  const rows = long ? Math.min(7, Math.max(2, Math.ceil(text.length / 42))) : undefined;
  return (
    <div className="space-y-1">
      <label className="block text-xs text-neutral-400">
        {typeof k === "number" ? null : label}
        <Box rows={rows} aria-label={typeof k === "number" ? `${label} ${k + 1}` : undefined} value={text} onChange={(e) => setDraft((d) => editText(d, path, e.target.value))} className={`${input} mt-1`} />
      </label>
      {thai.test(text) && (
        <Box rows={rows} placeholder="English (ไม่บังคับ)" aria-label={`${label} (English)`} value={draft.en[text] ?? ""} onChange={(e) => setDraft((d) => setIn(d, ["en", text], e.target.value))} className={`${input} text-neutral-400`} />
      )}
      {accept && (
        <div className="flex items-center gap-3">
          {accept === "image/*" && text && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previews[text] ?? asset(text)} alt="" className="h-14 rounded border border-neutral-700 object-contain" />
          )}
          <Upload accept={accept} busy={busy} onFiles={(files) => upload(path, files, fk === "image" && "ratio" in (path.slice(0, -1).reduce((x, p) => x[p], draft)) ? [...path.slice(0, -1), "ratio"] : undefined)}>
            {text ? "เปลี่ยนไฟล์" : "อัปโหลด"}
          </Upload>
        </div>
      )}
    </div>
  );
}

function Upload({ accept, busy, multiple, onFiles, children }) {
  return (
    <label className={`flex cursor-pointer items-center gap-1 text-sm text-indigo-300 hover:text-indigo-200 ${busy ? "pointer-events-none opacity-50" : ""}`}>
      <IconUpload className="size-4" /> {children}
      <input type="file" accept={accept} multiple={multiple} className="sr-only" onChange={(e) => { const files = [...e.target.files]; e.target.value = ""; if (files.length) onFiles(files); }} />
    </label>
  );
}

/** add, remove and reorder; items with fields fold away so a long list stays readable */
function List({ k, value, path, ctx, set, label }) {
  const [openAt, setOpenAt] = useState(-1);
  const accept = FILES[k];
  const shape = TEMPLATE[k];
  const move = (i, j) => {
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    set(next);
    if (openAt === i) setOpenAt(j);
  };
  const add = () => {
    set([...value, shape ? structuredClone(shape) : blank(value.at(-1) ?? (k === "items" ? { label: "", mean: 0 } : k === "skills" ? { name: "", proof: "" } : ""))]);
    setOpenAt(value.length);
  };
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-bold text-indigo-300">{label}</h4>
      {value.map((v, i) => {
        const folds = v && typeof v === "object";
        const name = folds ? v.title || v.school && `${v.level} · ${v.school}` || v.name || v.label || `รายการใหม่ ${i + 1}` : "";
        return (
          <div key={i} className="rounded-lg border border-white/15 bg-black/20 p-2">
            <div className="flex items-center gap-1">
              {folds ? (
                <button type="button" aria-expanded={openAt === i} onClick={() => setOpenAt(openAt === i ? -1 : i)} className="flex min-w-0 flex-1 items-center gap-1 text-left text-sm text-white">
                  <IconChevronRight className={`size-4 shrink-0 transition-transform ${openAt === i ? "rotate-90" : ""}`} />
                  <span className="truncate">{name}</span>
                </button>
              ) : (
                <span className="flex-1 text-xs text-neutral-500">{i + 1}</span>
              )}
              <button type="button" aria-label={`เลื่อนขึ้น ${i + 1}`} disabled={i === 0} className={small} onClick={() => move(i, i - 1)}><IconArrowUp className="size-4" /></button>
              <button type="button" aria-label={`เลื่อนลง ${i + 1}`} disabled={i === value.length - 1} className={small} onClick={() => move(i, i + 1)}><IconArrowDown className="size-4" /></button>
              <button type="button" aria-label={`ลบ ${i + 1}`} className={small} onClick={() => { if (confirm(`ลบ ${name || `รายการ ${i + 1}`}?`)) { set(value.filter((_, j) => j !== i)); setOpenAt(-1); } }}><IconTrash className="size-4" /></button>
            </div>
            {(!folds || openAt === i) && (
              <div className="mt-2">
                <Field k={i} value={v} path={[...path, i]} ctx={ctx} fileKey={accept ? k : undefined} />
              </div>
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={add} className="flex items-center gap-1 text-sm text-indigo-300 hover:text-indigo-200"><IconPlus className="size-4" /> เพิ่ม</button>
        {accept === "image/*" && <Upload accept={accept} multiple busy={ctx.busy} onFiles={(files) => ctx.upload(path, files, undefined, true)}>อัปโหลดหลายรูป</Upload>}
      </div>
    </div>
  );
}
