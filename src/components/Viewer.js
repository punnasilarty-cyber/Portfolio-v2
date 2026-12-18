"use client";

import { useEffect, useRef, useState } from "react";
import { IconChevronLeft, IconChevronRight, IconEye, IconX } from "@tabler/icons-react";
import { useLang } from "./Lang";

// Opens pictures in a full-screen dialog on this site.
// Default: pages stacked for reading. `swipe`: one picture per screen, swipe or arrows; click to enlarge.
export default function Viewer({ title, titles, pages, downloads = [], className, label, children, swipe = false, start = 0 }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(start);
  const [zoom, setZoom] = useState(false);
  const ref = useRef(null);
  const track = useRef(null);
  useEffect(() => {
    if (!open) return;
    ref.current.showModal();
    document.body.style.overflow = "hidden";
    if (track.current) track.current.scrollLeft = start * track.current.clientWidth;
    setAt(start);
    setZoom(false);
    return () => { document.body.style.overflow = ""; };
  }, [open, start]);

  const go = (i) => {
    const el = track.current;
    el.scrollTo({ left: i * el.clientWidth, behavior: document.documentElement.dataset.calm ? "instant" : "smooth" });
  };
  const heading = titles?.[at] ?? title;
  const arrow = "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-neutral-950/80 hover:bg-neutral-800";

  return (
    <>
      <button type="button" className={className} aria-label={label} onClick={() => setOpen(true)}>
        {children || <><IconEye className="h-4 w-4" />{t("เปิดอ่าน")}</>}
      </button>
      {open && (
        <dialog ref={ref} aria-label={heading} onClose={() => setOpen(false)}
          onKeyDown={(e) => swipe && ((e.key === "ArrowRight" && at < pages.length - 1 && go(at + 1)) || (e.key === "ArrowLeft" && at > 0 && go(at - 1)))}
          className={`m-0 h-dvh max-h-none w-screen max-w-none bg-neutral-950 text-white ${swipe ? "flex flex-col overflow-hidden" : "overflow-y-auto"}`}>
          <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-neutral-800 bg-neutral-950/95 px-4 py-3">
            <h3 className="flex-1 truncate text-sm font-semibold">{heading}</h3>
            {swipe && pages.length > 1 && <span className="text-xs tabular-nums text-neutral-400">{at + 1} / {pages.length}</span>}
            {downloads.map(([name, href]) => (
              <a key={name} href={href} download className="text-xs rounded-md bg-neutral-800 px-3 py-2 hover:bg-neutral-700">{name}</a>
            ))}
            <button type="button" aria-label={t("ปิด")} onClick={() => ref.current.close()} className="grid size-9 place-items-center rounded-md border border-neutral-700 hover:bg-neutral-800">
              <IconX className="size-4" />
            </button>
          </div>
          {swipe ? (
            <div className="relative min-h-0 flex-1">
              <div ref={track} className="flex h-full snap-x snap-mandatory overflow-x-auto"
                onScroll={(e) => {
                  const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
                  if (i !== at) { setAt(i); setZoom(false); }
                }}>
                {pages.map((src, i) => (
                  <div key={src} className={`h-full w-full shrink-0 snap-center overflow-auto p-4 ${zoom && i === at ? "" : "grid place-items-center"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={titles?.[i] ?? title} onClick={() => setZoom((z) => !z)}
                      className={zoom && i === at ? "w-[220%] max-w-none cursor-zoom-out" : "max-h-full max-w-full cursor-zoom-in rounded-md object-contain"} />
                  </div>
                ))}
              </div>
              {at > 0 && <button type="button" aria-label={t("ก่อนหน้า")} onClick={() => go(at - 1)} className={`${arrow} left-2`}><IconChevronLeft className="size-5" /></button>}
              {at < pages.length - 1 && <button type="button" aria-label={t("ถัดไป")} onClick={() => go(at + 1)} className={`${arrow} right-2`}><IconChevronRight className="size-5" /></button>}
            </div>
          ) : (
            <div className="mx-auto max-w-4xl space-y-4 p-4">
              {pages.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={`${title} ${i + 1}/${pages.length}`} loading="lazy" className="w-full h-auto rounded-md bg-white" />
              ))}
            </div>
          )}
        </dialog>
      )}
    </>
  );
}
