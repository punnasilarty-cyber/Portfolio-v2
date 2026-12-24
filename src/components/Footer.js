"use client";

import { useLang } from "./Lang";
import { oldSite } from "../portfolio";
import { useSite, asset } from "./Site";
import { CalmToggle } from "./Motion";

const linkCls =
  "transition-colors hover:text-black text-muted dark:text-muted-dark dark:hover:text-neutral-400 text-xs sm:text-sm";

export default function Footer() {
  const { t } = useLang();
  const { contacts } = useSite();
  const cols = [
    ["หน้า", [["หน้าแรก", asset()], ["ผลงาน", asset("#works")], ["ติดต่อ", asset("#contact")]]],
    ["ติดต่อ", contacts.map((c) => [c.name, c.href || asset("#contact")])],
    ["เว็บเดิม", [["พอร์ตฉบับเต็ม", oldSite], ["แก้ไขเว็บ", asset("#edit")]]],
  ];
  return (
    <div className="relative">
      <div className="relative border-t border-neutral-900 bg-primary px-4 pt-10 pb-12 sm:px-6 sm:pt-12 sm:pb-14 md:px-8 md:pt-14 md:pb-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 text-sm text-neutral-500 dark:text-neutral-400 sm:flex-row sm:justify-between sm:gap-10">
          <div>
            <div className="mb-4 flex">
              <a className="font-normal flex space-x-2 items-center text-sm mr-4 text-black px-2 py-1 relative z-20" href={asset()}>
                <span className="text-white font-bold">Punnasin</span>
              </a>
            </div>
            <div className="text-xs sm:text-sm">{t("© 2026 ปุณณศิลป์ นามวัฒน์")}</div>
            <div className="mt-2 text-xs sm:text-sm">{t("นักเรียน ม.4 โรงเรียนสุรวิทยาคาร")}</div>
            <CalmToggle />
          </div>
          <div className="grid grid-cols-3 items-start gap-4 sm:gap-6 md:gap-10">
            {cols.map(([title, links]) => (
              <div key={title} className="flex flex-col space-y-3 sm:space-y-4">
                <span className="text-[10px] uppercase tracking-widest text-neutral-600 sm:text-xs">{t(title)}</span>
                {links.map(([label, h]) => (
                  <a key={label} className={linkCls} href={h}>{t(label)}</a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
