"use client";

import { useEffect, useRef, useState } from "react";
import { IconEye, IconX } from "@tabler/icons-react";
import { useLang } from "./Lang";

// Opens pictures of a document (or a work image) in a full-screen dialog on this site.
export default function Viewer({ title, pages, downloads = [], className, label, children }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    ref.current.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <button type="button" className={className} aria-label={label} onClick={() => setOpen(true)}>
        {children || <><IconEye className="h-4 w-4" />{t("เปิดอ่าน")}</>}
      </button>
      {open && (
        <dialog ref={ref} aria-label={title} onClose={() => setOpen(false)} className="m-0 h-dvh max-h-none w-screen max-w-none bg-neutral-950 text-white overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-neutral-800 bg-neutral-950/95 px-4 py-3">
            <h3 className="flex-1 truncate text-sm font-semibold">{title}</h3>
            {downloads.map(([name, href]) => (
              <a key={name} href={href} download className="text-xs rounded-md bg-neutral-800 px-3 py-2 hover:bg-neutral-700">{name}</a>
            ))}
            <button type="button" aria-label={t("ปิด")} onClick={() => ref.current.close()} className="grid size-9 place-items-center rounded-md border border-neutral-700 hover:bg-neutral-800">
              <IconX className="size-4" />
            </button>
          </div>
          <div className="mx-auto max-w-4xl space-y-4 p-4">
            {pages.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt={`${title} ${i + 1}/${pages.length}`} loading="lazy" className="w-full h-auto rounded-md bg-white" />
            ))}
          </div>
        </dialog>
      )}
    </>
  );
}
