"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { useLang } from "./Lang";

export default function CopyButton({ value }) {
  const { t } = useLang();
  const [state, setState] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setState("คัดลอกแล้ว"); }
    catch { setState("คัดลอกไม่ได้"); }
    setTimeout(() => setState(""), 2000);
  };
  return (
    <button type="button" onClick={copy} className="mo-btn relative z-10 mt-3 flex items-center gap-1 rounded-md border border-white/10 bg-neutral-800 px-3 py-1.5 text-xs text-white hover:bg-neutral-700">
      {state === "คัดลอกแล้ว" ? <IconCheck className="size-3.5 text-green-400" /> : <IconCopy className="size-3.5" />}
      <span role="status">{t(state || "คัดลอก")}</span>
    </button>
  );
}
