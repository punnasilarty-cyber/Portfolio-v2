"use client";

import { useEffect, useState } from "react";
import { IconArrowUp, IconTrash, IconPlus, IconUpload } from "@tabler/icons-react";
import { defaults, asset } from "./Site";
import { setIn, blank, editText } from "../edit-utils";

// Saves straight into the gh-pages branch with the owner's GitHub token (kept in this browser only).
const REPO = "punnasilarty-cyber/Portfolio-v2";
const BRANCH = "gh-pages";
const API = `https://api.github.com/repos/${REPO}`;
const TOKEN_KEY = "gh-token";

const LABEL = {
  profile: "โปรไฟล์", name: "ชื่อ", thaiName: "ชื่อไทย", intro: "คำแนะนำตัว", about: "เกี่ยวกับฉัน (ย่อหน้าละช่อง)",
  contacts: "ช่องทางติดต่อ", value: "ที่แสดง", href: "ลิงก์ (เว้นว่างได้)",
  education: "ประวัติการศึกษา", level: "ระดับชั้น", school: "โรงเรียน", period: "ปีการศึกษา", logo: "ตราโรงเรียน",
  website: "เว็บโรงเรียน", motto: "คำขวัญ", program: "สายการเรียน", why: "เหตุผลที่เลือก", current: "กำลังเรียนอยู่",
  works: "ผลงานที่มีรูป", title: "หัวข้อ", kind: "ประเภท", summary: "คำอธิบาย", image: "รูป", ratio: "สัดส่วนรูป กว้าง/สูง (ตั้งเองตอนอัปโหลด)",
  reports: "รายงาน", pdf: "ไฟล์ PDF", docx: "ไฟล์ Word", pages: "รูปแต่ละหน้า (ใช้ตอนกดเปิดอ่าน)",
  survey: "แบบสอบถาม", note: "หมายเหตุ", items: "ข้อ", label: "หัวข้อ", mean: "ค่าเฉลี่ย",
  learning: "เส้นทางการเรียนรู้", certificates: "เกียรติบัตร", activities: "กิจกรรม", date: "วันที่หรือปี", interests: "สิ่งที่สนใจ", skills: "ทักษะ", proof: "หลักฐาน", goal: "เป้าหมาย",
};
const FILES = { image: "image/*", logo: "image/*", pages: "image/*", pdf: ".pdf", docx: ".docx" };
const HIDDEN = new Set(["en"]);
// shape of a new item for lists that start empty
const TEMPLATE = {
  certificates: { title: "", date: "", summary: "", image: "" },
  activities: { title: "", date: "", summary: "", image: "" },
};
const thai = /[\u0E00-\u0E7F]/;

const input = "w-full rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500";
const small = "grid size-8 place-items-center rounded-md border border-neutral-800 text-neutral-400 hover:bg-neutral-800 hover:text-white";
const btn = "rounded-md px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50";

const toB64 = (blob) =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1]);
    r.onerror = no;
    r.readAsDataURL(blob);
  });
const fromB64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g, "")), (c) => c.charCodeAt(0)));

async function gh(token, path, init) {
  const r = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (!r.ok && r.status !== 404) throw new Error(`GitHub ${r.status}: ${(await r.json().catch(() => ({}))).message || ""}`);
  return r.status === 404 ? null : r.json();
}
const filePath = (p) => `/contents/${p.split("/").map(encodeURIComponent).join("/")}`;
const sha = async (token, p) => (await gh(token, `${filePath(p)}?ref=${BRANCH}`))?.sha;
async function putFile(token, p, content, message) {
  await gh(token, filePath(p), {
    method: "PUT",
    body: JSON.stringify({ message, content, branch: BRANCH, sha: await sha(token, p) }),
  });
}

export default function Editor() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState("");
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
    if (saved) login(saved, false);
  }, []);

  async function login(tok, remember) {
    setBusy(true);
    setStatus("กำลังตรวจสอบ…");
    try {
      const repo = await gh(tok, "");
      if (!repo?.permissions?.push) throw new Error("token นี้ไม่มีสิทธิ์เขียน repo Portfolio-v2");
      const me = await fetch("https://api.github.com/user", { headers: { Authorization: `Bearer ${tok}` } }).then((r) => (r.ok ? r.json() : {}));
      const file = await gh(tok, `${filePath("site.json")}?ref=${BRANCH}`);
      setDraft(file ? { ...defaults, ...JSON.parse(fromB64(file.content)) } : defaults);
      (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, tok);
      setToken(tok);
      setUser(me.login || "");
      setStatus("");
    } catch (e) {
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
      setStatus(`เข้าสู่ระบบไม่ได้: ${e.message}`);
    }
    setBusy(false);
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setDraft(null);
  }

  async function upload(path, file, ratioPath) {
    if (!file) return;
    setBusy(true);
    setStatus(`กำลังอัปโหลด ${file.name}…`);
    try {
      const p = `uploads/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "-")}`;
      await putFile(token, p, await toB64(file), `Upload ${p}`);
      let ratio;
      if (ratioPath && file.type.startsWith("image/")) {
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await img.decode();
        ratio = img.naturalWidth / img.naturalHeight;
      }
      setDraft((d) => (ratio ? setIn(setIn(d, path, p), ratioPath, ratio) : setIn(d, path, p)));
      setStatus(`อัปโหลดแล้ว อย่าลืมกด "บันทึกขึ้นเว็บ"`);
    } catch (e) {
      setStatus(`อัปโหลดไม่สำเร็จ: ${e.message}`);
    }
    setBusy(false);
  }

  async function save() {
    setBusy(true);
    setStatus("กำลังบันทึก…");
    try {
      const json = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
      await putFile(token, "site.json", await toB64(json), "Edit site from the web editor");
      setStatus("บันทึกแล้ว เว็บจะเปลี่ยนภายในประมาณ 1–2 นาที");
    } catch (e) {
      setStatus(`บันทึกไม่สำเร็จ: ${e.message}`);
    }
    setBusy(false);
  }

  if (!token || !draft) return <Login onLogin={login} busy={busy} status={status} />;

  const ctx = { draft, setDraft, upload, busy };
  return (
    <div className="max-w-3xl mx-auto px-4 pt-28 pb-40">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-white flex-1">แก้ไขเว็บ</h1>
        {user && <span className="text-sm text-neutral-400">{user}</span>}
        <button type="button" onClick={logout} className={`${btn} bg-neutral-800 hover:bg-neutral-700`}>ออกจากระบบ</button>
      </div>
      <p className="mt-2 text-sm text-neutral-400">ช่อง “English” ใต้ข้อความไทยคือคำแปลตอนกดปุ่ม EN เว้นว่างไว้ได้</p>
      <div className="mt-8 space-y-6">
        {Object.entries(draft).filter(([k]) => !HIDDEN.has(k)).map(([k, v]) => (
          <Field key={k} k={k} value={v} path={[k]} ctx={ctx} />
        ))}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-800 bg-neutral-950/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <p className="flex-1 text-sm text-neutral-300" role="status">{status}</p>
          <button type="button" disabled={busy} onClick={save} className={`${btn} bg-indigo-500 hover:bg-indigo-400`}>บันทึกขึ้นเว็บ</button>
        </div>
      </div>
    </div>
  );
}

function Login({ onLogin, busy, status }) {
  const [tok, setTok] = useState("");
  const [remember, setRemember] = useState(false);
  return (
    <form
      className="max-w-md mx-auto px-4 pt-32 pb-40 space-y-4"
      onSubmit={(e) => { e.preventDefault(); onLogin(tok.trim(), remember); }}
    >
      <h1 className="text-2xl font-bold text-white">เข้าสู่ระบบแก้ไขเว็บ</h1>
      <p className="text-sm text-neutral-400">
        ใช้ GitHub token ที่มีสิทธิ์ <b>Contents: Read and write</b> เฉพาะ repo Portfolio-v2 token เก็บไว้ในเบราว์เซอร์นี้เท่านั้น
      </p>
      <label className="block text-sm text-neutral-300">
        GitHub token
        <input type="password" autoComplete="current-password" required value={tok} onChange={(e) => setTok(e.target.value)} className={`${input} mt-1`} />
      </label>
      <label className="flex items-center gap-2 text-sm text-neutral-400">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        จำไว้ในเครื่องนี้ (อย่าติ๊กในเครื่องคนอื่น)
      </label>
      <button type="submit" disabled={busy || !tok.trim()} className={`${btn} w-full bg-indigo-500 hover:bg-indigo-400`}>เข้าสู่ระบบ</button>
      <p className="text-sm text-neutral-300" role="status">{status}</p>
      <a className="block text-sm text-indigo-300 hover:text-indigo-200" target="_blank" rel="noreferrer noopener"
        href="https://github.com/settings/personal-access-tokens/new">สร้าง token ใหม่ที่ GitHub →</a>
    </form>
  );
}

function Field({ k, value, path, ctx, fileKey }) {
  const { draft, setDraft, upload, busy } = ctx;
  const label = typeof k === "number" ? `${k + 1}` : LABEL[k] || k;
  const set = (v) => setDraft((d) => setIn(d, path, v));

  if (Array.isArray(value)) {
    const accept = FILES[k];
    return (
      <fieldset className="rounded-lg border border-neutral-800 p-4 space-y-3">
        <legend className="px-2 text-sm font-semibold text-white">{label}</legend>
        {value.map((v, i) => (
          <div key={i} className="flex gap-2 items-start">
            <div className="flex-1 min-w-0">
              <Field k={i} value={v} path={[...path, i]} ctx={ctx} fileKey={accept ? k : undefined} />
            </div>
            <div className="flex flex-col gap-1 pt-6">
              {i > 0 && (
                <button type="button" aria-label="เลื่อนขึ้น" className={small} onClick={() => set([...value.slice(0, i - 1), v, value[i - 1], ...value.slice(i + 1)])}>
                  <IconArrowUp className="size-4" />
                </button>
              )}
              <button type="button" aria-label="ลบ" className={small} onClick={() => confirm("ลบรายการนี้?") && set(value.filter((_, j) => j !== i))}>
                <IconTrash className="size-4" />
              </button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => set([...value, blank(value.at(-1) ?? TEMPLATE[k] ?? "")])} className="flex items-center gap-1 text-sm text-indigo-300 hover:text-indigo-200">
          <IconPlus className="size-4" /> เพิ่ม
        </button>
      </fieldset>
    );
  }

  if (value && typeof value === "object") {
    return (
      <fieldset className="rounded-lg border border-neutral-800 p-4 space-y-3">
        <legend className="px-2 text-sm font-semibold text-white">{label}</legend>
        {Object.entries(value).map(([kk, v]) => (
          <Field key={kk} k={kk} value={v} path={[...path, kk]} ctx={ctx} />
        ))}
      </fieldset>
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
      <label className="block text-xs text-neutral-500">
        {label}
        <input type="number" step="any" value={value} onChange={(e) => set(Number(e.target.value))} className={`${input} mt-1`} />
      </label>
    );
  }

  const text = value ?? "";
  const fk = fileKey || k;
  const accept = FILES[fk];
  const ratioPath = fk === "image" ? [...path.slice(0, -1), "ratio"] : undefined;
  const long = text.length > 60;
  const Box = long ? "textarea" : "input";
  return (
    <div className="space-y-1">
      <label className="block text-xs text-neutral-500">
        {label}
        <Box rows={long ? Math.min(6, Math.ceil(text.length / 70)) : undefined} value={text}
          onChange={(e) => setDraft((d) => editText(d, path, e.target.value))} className={`${input} mt-1`} />
      </label>
      {thai.test(text) && (
        <Box rows={long ? Math.min(6, Math.ceil(text.length / 90)) : undefined} placeholder="English" aria-label={`${label} (English)`}
          value={draft.en[text] ?? ""} onChange={(e) => setDraft((d) => setIn(d, ["en", text], e.target.value))}
          className={`${input} text-neutral-300`} />
      )}
      {accept && (
        <div className="flex items-center gap-3">
          {accept === "image/*" && text && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset(text)} alt="" className="h-14 rounded border border-neutral-800 object-contain" />
          )}
          <label className={`flex cursor-pointer items-center gap-1 text-sm text-indigo-300 hover:text-indigo-200 ${busy ? "pointer-events-none opacity-50" : ""}`}>
            <IconUpload className="size-4" /> อัปโหลดไฟล์ใหม่
            <input type="file" accept={accept} className="sr-only" onChange={(e) => upload(path, e.target.files[0], ratioPath)} />
          </label>
        </div>
      )}
    </div>
  );
}
