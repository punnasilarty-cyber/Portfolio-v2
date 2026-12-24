"use client";

import { IconCertificate, IconSchool, IconPhoto, IconChartBar, IconRoute, IconMail, IconCheck, IconFileText, IconDownload, IconExternalLink } from "@tabler/icons-react";
import Reveal from "./Reveal";
import Viewer from "./Viewer";
import CopyButton from "./CopyButton";
import { useLang } from "./Lang";
import { oldSite } from "../portfolio";
import { useSite } from "./Site";

const gradText = "bg-clip-text text-transparent bg-linear-to-b from-neutral-800 via-white to-white";
const balance = { display: "inline-block", verticalAlign: "top", textWrap: "balance" };

function IconTile({ children }) {
  return (
    <div className="[perspective:400px] [transform-style:preserve-3d]">
      <div
        className="h-14 w-14 p-[4px] rounded-md bg-linear-to-b from-neutral-800 to-neutral-950 mx-auto relative"
        style={{ transform: "rotateX(25deg)", transformOrigin: "center" }}
      >
        <div className="bg-charcoal rounded-[5px] h-full w-full relative z-20 flex justify-center items-center overflow-hidden">
          {children}
        </div>
        <div className="absolute bottom-0 inset-x-0 bg-neutral-600 opacity-50 rounded-full blur-lg h-4 w-full mx-auto z-30" />
        <div className="absolute bottom-0 inset-x-0 bg-linear-to-r from-transparent via-cyan-500 to-transparent h-px w-[60%] mx-auto" />
        <div className="absolute bottom-0 inset-x-0 bg-linear-to-r from-transparent via-cyan-600 blur-xs to-transparent h-[8px] w-[60%] mx-auto" />
      </div>
    </div>
  );
}

function SectionHead({ icon, title, sub }) {
  return (
    <>
      <IconTile>{icon}</IconTile>
      <h2 className={`mo-head max-w-5xl mx-auto text-center tracking-tight ${gradText} text-3xl md:text-5xl md:leading-tight pt-4 font-bold`}>
        <span style={balance}>{title}</span>
      </h2>
      {sub && (
        <p className="text-sm md:text-base max-w-4xl my-4 mx-auto text-zinc-50 text-center font-normal">
          <span style={balance}>{sub}</span>
        </p>
      )}
    </>
  );
}

// A short light running round the frame; -2px puts it on the middle of the 4px border.
function BorderLight() {
  const rect = { width: "100%", height: "100%", rx: 28, fill: "none", stroke: "#6366f1", pathLength: 100, strokeDasharray: "10 90", strokeLinecap: "round" };
  return (
    <svg aria-hidden="true" className="border-light absolute z-40 pointer-events-none overflow-visible" style={{ top: -2, left: -2, width: "calc(100% + 4px)", height: "calc(100% + 4px)" }}>
      <rect {...rect} strokeWidth="1" />
    </svg>
  );
}

const lights = (
  <div className="absolute top-0 left-0 w-screen h-screen z-40 pointer-events-none">
    <div className="absolute top-0 left-0" style={{ transform: "translateY(-350px) rotate(-45deg)", width: 560, height: 1380, background: "radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(0,0%,85%,.08) 0, hsla(0,0%,55%,.02) 50%, hsla(0,0%,45%,0) 80%)" }} />
    <div className="absolute top-0 left-0" style={{ transform: "rotate(-45deg) translate(5%, -50%)", transformOrigin: "top left", width: 240, height: 1380, background: "radial-gradient(50% 50% at 50% 50%, hsla(0,0%,85%,.06) 0, hsla(0,0%,45%,.02) 80%, transparent 100%)" }} />
    <div className="absolute top-0 left-0" style={{ borderRadius: 20, transform: "rotate(-45deg) translate(-180%, -70%)", transformOrigin: "top left", width: 240, height: 1380, background: "radial-gradient(50% 50% at 50% 50%, hsla(0,0%,85%,.04) 0, hsla(0,0%,45%,.02) 80%, transparent 100%)" }} />
  </div>
);

function Shot({ src, alt, ratio }) {
  return (
    <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg relative shadow-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" className="w-full rounded-lg shadow-xl object-cover" style={{ aspectRatio: ratio, boxShadow: "0 20px 25px -5px rgba(99,102,241,0.2)" }} />
      <div className="absolute bottom-0 w-full h-px inset-x-0 bg-linear-to-r from-transparent via-secondary to-transparent" />
      <div className="absolute bottom-0 w-40 mx-auto h-px inset-x-10 bg-linear-to-r from-transparent via-indigo-500 to-transparent" />
    </div>
  );
}

const btn = "mo-btn group hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer relative z-10 border text-white text-sm transition font-medium duration-200 rounded-md px-4 py-2 flex items-center justify-center gap-2";
const btnMain = `${btn} bg-secondary hover:bg-secondary/90 border-secondary shadow-[0px_1px_0px_0px_#FFFFFF60_inset]`;
const btnGhost = `${btn} bg-neutral-800 hover:bg-neutral-900 border-transparent shadow-[0px_1px_0px_0px_#FFFFFF20_inset]`;

/** date, place, my role, what I learned and a link: only what has been filled in */
function Details({ item, skipDate }) {
  const { t } = useLang();
  const rows = [["วันที่", skipDate ? "" : item.date], ["สถานที่", item.place], ["บทบาทของฉัน", item.role], ["สิ่งที่ได้เรียนรู้", item.learned]].filter(([, v]) => v);
  return (
    <>
      {rows.map(([k, v]) => (
        <p key={k} className="text-sm text-neutral-400 mt-2 whitespace-pre-line"><span className="text-neutral-200">{t(k)}:</span> {t(v)}</p>
      ))}
      {item.link && (
        <a href={item.link} target="_blank" rel="noreferrer noopener" className="relative z-10 mt-2 inline-flex items-center gap-1 text-sm text-cyan-300 hover:text-cyan-200">
          {t("เปิดดู")} <IconExternalLink className="size-4" />
        </a>
      )}
    </>
  );
}

/** extra pictures of one item, opening the same gallery */
function Thumbs({ item, all }) {
  const { t } = useLang();
  const more = item.more.filter(Boolean);
  if (!more.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {more.map((src, i) => (
        <Viewer key={i} swipe start={all.findIndex((p) => p.src === src)} title={t(item.title)} titles={all.map((p) => t(p.title))} pages={all.map((p) => p.src)} className="relative z-10 cursor-zoom-in" label={`${t("เปิดรูป")} ${t(item.title)} ${i + 2}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" loading="lazy" className="size-16 rounded-md border border-neutral-800 object-cover" />
        </Viewer>
      ))}
    </div>
  );
}

export default function Home() {
  const { t, years } = useLang();
  const { profile, contacts, education, works, reports, survey, learning, certificates, activities, ui, show } = useSite();
  const workPictures = works.flatMap((w) => [w.image, ...w.more].filter(Boolean).map((src) => ({ src, title: w.title })));
  return (
    <div className="relative overflow-clip">
      {lights}
      {/* Hero */}
      <div id="top" className="header flex flex-col relative overflow-clip">
        <div className="relative isolate overflow-clip pt-28 md:pt-40">
        <div className="mo-sink max-w-7xl mx-auto px-4 flex flex-col items-center justify-center">
          <p className="text-cyan-300 text-2xl md:text-4xl font-bold tracking-[0.3em] pl-[0.3em] relative z-10">{t(ui.heroLabel)}</p>
          <h1 className={`tracking-tight ${gradText} text-4xl md:text-6xl lg:text-8xl font-semibold max-w-6xl mx-auto text-center relative z-10 py-6`}>
            <span style={balance}>{profile.name.toUpperCase()}</span>
          </h1>
          <p className="mo-in [animation-delay:0.15s] my-4 font-normal text-center text-base md:text-xl text-zinc-300 max-w-3xl mx-auto relative z-10">
            <span style={balance}>{t(profile.intro)}</span>
          </p>
          <div className="mo-in [animation-delay:0.3s] flex flex-wrap items-center gap-4 justify-center my-10 relative z-10">
            <a className={`${btnMain} !text-lg`} href="#works">
              <span>{t("ดูผลงาน")}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white group-hover:translate-x-1 h-3 w-3 mt-0.5 transition-transform duration-200" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <a className={`${btnGhost} !text-lg`} href="#contact">{t("ติดต่อ")}</a>
          </div>
        </div>

        </div>

        {/* About, in the tilted frame the original used for its hero */}
        {show.about && <div className="flex items-center justify-center relative p-2 md:p-20">
          <div className="w-full relative" style={{ perspective: "1000px" }}>
            <div
              className="max-w-5xl z-40 mx-auto w-full border-4 border-neutral-900 p-2 bg-charcoal rounded-[30px] relative"
              style={{ boxShadow: "rgba(0,0,0,0.29) 0px 9px 20px, rgba(0,0,0,0.26) 0px 37px 37px, rgba(0,0,0,0.15) 0px 84px 50px", transform: "rotateX(12deg)" }}
            >
              <BorderLight />
              <div className="glass rounded-[24px] p-6 md:p-12 space-y-4">
                <h3 className="text-xl md:text-2xl font-bold text-white">{t(ui.aboutTitle)}</h3>
                {profile.about.map((p, i) => (
                  <p key={i} className="text-sm md:text-lg text-neutral-300 leading-relaxed">{t(p)}</p>
                ))}
              </div>
            </div>
          </div>
        </div>}
      </div>

      {/* Education */}
      {show.education && <div id="education" className="relative z-20 md:my-20 scroll-mt-20" style={{ "--top": "rgba(97,106,115,.12)", "--bottom": "transparent", "--conic-size": "600px" }}>
        <div
          className="w-full h-[var(--conic-size)] mb-[calc(-1*var(--conic-size))] pointer-events-none select-none relative z-0 after:content-[''] after:absolute after:inset-0 after:bg-linear-to-b after:from-transparent after:to-[var(--charcoal)]"
          style={{
            background:
              "conic-gradient(from 90deg at 100% 0%, var(--top), var(--bottom) 180deg) 0% 0% / 50% 100% no-repeat, conic-gradient(from 270deg at 0% 0%, var(--bottom) 180deg, var(--top)) 100% 0% / 50% 100% no-repeat",
            opacity: 0.9,
          }}
        />
        <div className="px-4 md:px-10 py-20 max-w-5xl mx-auto relative z-40">
          <SectionHead icon={<IconSchool className="h-6 w-6 text-cyan-500" />} title={t(ui.educationTitle)} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 py-10">
            {education.map((e, n) => (
              <div key={n} className="mo-card flex flex-col"><div className={`flex-1 p-6 md:p-8 rounded-xl glass flex flex-col ${e.current ? "ring-1 ring-cyan-500/40" : ""}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-yellow-400">{t(e.level)}</h3>
                  {e.current && <span className="text-xs rounded-full px-3 py-1 bg-green-700 text-white">{t("ปัจจุบัน")}</span>}
                </div>
                <p className="text-sm text-neutral-400">{years(e.period)}</p>
                {e.logo && <span className="mx-auto mt-6 grid h-40 w-40 place-items-center overflow-hidden rounded-full border-2 border-yellow-400 bg-white shadow-[0_0_24px_rgba(250,204,21,0.35)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={e.logo} alt={`${t("ตรา")} ${t(e.school)}`} className="h-[7.5rem] w-[7.5rem] object-contain" loading="lazy" />
                </span>}
                <a href={e.website} target="_blank" rel="noreferrer noopener" className="mt-5 text-2xl font-bold text-center text-white text-balance hover:text-yellow-200">{t(e.school)}</a>
                {e.program && <p className="text-sm text-center text-neutral-300 mt-2">{t(e.program)}</p>}
                {e.why && <p className="text-sm text-center text-neutral-400 mt-1">{t("เหตุผลที่เลือก")}: {t(e.why)}</p>}
                <p className="text-sm text-center text-neutral-300 mt-auto pt-5">{e.motto && `“${t(e.motto)}”`}</p>
              </div></div>
            ))}
          </div>
        </div>
      </div>}

      {/* decoration only: the same names are headings below */}
      <div aria-hidden="true" className="mo-band text-2xl md:text-4xl font-bold text-neutral-700">
        <div className="mo-track">
          {[0, 1].map((half) => (
            <span key={half} className="!pr-0 flex">
              {[ui.educationTitle, ui.worksTitle, ui.contactTitle].map((s, i) => <span key={i}>{t(s)} ✦</span>)}
            </span>
          ))}
        </div>
      </div>

      {/* Works */}
      {show.works && <div id="works" className="w-full relative h-full pt-20 md:pt-40 scroll-mt-20" style={{ background: "var(--charcoal)" }}>
        <div className="px-6">
          <SectionHead
            icon={<IconPhoto className="h-6 w-6 text-cyan-500" />}
            title={t(ui.worksTitle)}
            sub={t(ui.worksSub)}
          />
        </div>
        <div className="max-w-7xl mx-auto p-6 md:p-10">
          {works.map((w, i) => (
            <div key={i} className="my-10 lg:my-32 relative grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
              <Reveal from={250} className={i % 2 ? "lg:order-2" : ""}>
                <IconPhoto className="h-8 w-8 text-secondary" />
                <p className="mt-2 text-sm text-neutral-500">{t(w.kind)}</p>
                <h3 className="mt-1 font-bold text-2xl lg:text-3xl text-white">{t(w.title)}</h3>
                <p className="text-base text-neutral-400 max-w-sm mt-3 whitespace-pre-line">{t(w.summary)}</p>
                <Details item={w} />
              </Reveal>
              <Reveal from={-200} className="col-span-1 lg:col-span-2">
                {w.image && <Viewer swipe start={workPictures.findIndex((p) => p.src === w.image)} title={t(w.title)} titles={workPictures.map((p) => t(p.title))} pages={workPictures.map((p) => p.src)} className="block w-full cursor-zoom-in" label={`${t("เปิดรูป")} ${t(w.title)}`}>
                  <Shot src={w.image} alt={t(w.title)} ratio={w.ratio} />
                </Viewer>}
                <Thumbs item={w} all={workPictures} />
              </Reveal>
            </div>
          ))}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-10">
            {reports.map((r, i) => (
              <div key={i} className="mo-card"><div className="h-full p-6 rounded-xl glass">
                <IconFileText className="h-6 w-6 text-cyan-500" />
                <h3 className="text-lg font-semibold text-white pt-3">{t(r.title)}</h3>
                <p className="text-sm text-neutral-400">{t(r.summary)}</p>
                <div className="flex flex-wrap gap-3 mt-4">
                  {r.pages.length > 0 && <Viewer title={t(r.title)} pages={r.pages} downloads={[["PDF", r.pdf], ["Word", r.docx]].filter(([, href]) => href)} className={btnMain} />}
                  {r.pdf && <a className={btnGhost} href={r.pdf} download>PDF <IconDownload className="h-4 w-4" /></a>}
                  {r.docx && <a className={btnGhost} href={r.docx} download>Word <IconDownload className="h-4 w-4" /></a>}
                </div>
              </div></div>
            ))}
          </div>
        </div>
      </div>}

      {/* Survey: hidden for now, set SHOW_SURVEY in Motion.js to bring it back */}
      {show.survey && <div id="survey" className="relative py-20 scroll-mt-20">
        {lights}
        <div className="max-w-3xl mx-auto px-4">
          <SectionHead icon={<IconChartBar className="h-6 w-6 text-cyan-500" />} title={t(survey.title)} sub={t(survey.note)} />
          <div className="glass rounded-xl p-6 md:p-10 mt-10 space-y-5">
            {survey.items.map((s, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-300">{t(s.label)}</span>
                  <span className="text-white font-bold tabular-nums">{Number(s.mean).toFixed(2)}</span>
                </div>
                <div className="h-2 mt-2 rounded-full bg-neutral-800 overflow-hidden">
                  <div className="h-full rounded-full bg-linear-to-r from-cyan-700 to-cyan-400" style={{ width: `${(s.mean / 5) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>}

      {/* shown only once something has been added in the editor */}
      {[["activities", ui.activitiesTitle, activities, IconPhoto], ["certificates", ui.certificatesTitle, certificates, IconCertificate]].map(([id, name, list, Icon]) => {
        const pictures = list.flatMap((x) => [x.image, ...x.more].filter(Boolean).map((src) => ({ src, title: x.title })));
        return list.length > 0 && (
          <div key={id} id={id} className="py-20 scroll-mt-20">
            <SectionHead icon={<Icon className="h-6 w-6 text-cyan-500" />} title={t(name)} />
            <div className="max-w-7xl mx-auto px-4 md:px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
              {list.map((x, i) => (
                <div key={i} className="mo-card">
                  <div className="h-full glass rounded-xl p-4">
                    {x.image && (
                      <Viewer swipe start={pictures.findIndex((p) => p.src === x.image)} title={t(x.title)} titles={pictures.map((p) => t(p.title))} pages={pictures.map((p) => p.src)} className="block w-full cursor-zoom-in" label={`${t("เปิดรูป")} ${t(x.title)}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={x.image} alt={t(x.title)} loading="lazy" className="w-full aspect-[4/3] object-contain rounded-lg bg-neutral-900" />
                      </Viewer>
                    )}
                    <h3 className="text-lg font-semibold text-white pt-3">{t(x.title)}</h3>
                    {x.date && <p className="text-xs text-neutral-500">{t(x.date)}</p>}
                    {x.summary && <p className="text-sm text-neutral-400 mt-2 whitespace-pre-line">{t(x.summary)}</p>}
                    <Details item={x} skipDate />
                    <Thumbs item={x} all={pictures} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Learning route: hidden, set SHOW_LEARNING in Motion.js to bring it back */}
      {show.learning && <div id="learning" className="py-20 sm:py-32 scroll-mt-20">
        <SectionHead icon={<IconRoute className="h-6 w-6 text-cyan-500" />} title={t("เส้นทางการเรียนรู้")} sub={`${t("สิ่งที่สนใจ")}: ${t(learning.interests)}`} />
        <div className="max-w-7xl mx-auto px-4 md:px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 py-12">
          {learning.skills.map((s, i) => (
            <div key={i} className="mo-card flex flex-col"><div className={`flex-1 px-6 py-6 rounded-lg relative overflow-hidden ${i === 3 ? "bg-radial-[at_30%_0%] from-neutral-900 to-neutral-950" : "glass"}`}>
              {i === 3 && <span className="meteor top-0 block" />}
              <h3 className="text-lg font-semibold text-white">{t(s.name)}</h3>
              <div className="flex gap-2 items-start mt-4">
                <IconCheck className="h-4 w-4 text-neutral-300 mt-0.5 shrink-0" />
                <p className="text-sm text-neutral-400">{t(s.proof)}</p>
              </div>
            </div></div>
          ))}
        </div>
        <p className="text-center text-neutral-300 max-w-2xl mx-auto px-4">
          <span className="text-neutral-500">{t("เป้าหมาย")}: </span>{t(learning.goal)}
        </p>
      </div>}

      {/* Contact */}
      <div id="contact" className="pb-32 scroll-mt-20">
        <SectionHead icon={<IconMail className="h-6 w-6 text-cyan-500" />} title={t(ui.contactTitle)} />
        <div className="max-w-4xl mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-3 gap-4 mt-10">
          {contacts.map((c, i) => {
            const body = (
              <>
                <p className="text-xs text-neutral-500">{t(c.name)}</p>
                <p className="text-white font-medium break-all mt-1">{c.value}</p>
              </>
            );
            const copyable = c.value.includes("@") || c.name === "Discord";
            return (
              <div key={i} className="glass rounded-xl p-5 flex flex-col items-start">
                {c.href ? (
                  <a href={c.href} target="_blank" rel="noreferrer noopener" className="relative z-10 block w-full hover:underline underline-offset-4">{body}</a>
                ) : (
                  <div>{body}</div>
                )}
                {copyable && <CopyButton value={c.value} />}
              </div>
            );
          })}
        </div>
        <p className="text-center text-sm text-neutral-500 mt-10">
          {t("เว็บพอร์ตฉบับเต็ม")}:{" "}
          <a className="text-neutral-300 hover:text-white underline underline-offset-4" href={oldSite} target="_blank" rel="noreferrer noopener">{oldSite.replace("https://", "")}</a>
        </p>
      </div>
    </div>
  );
}
