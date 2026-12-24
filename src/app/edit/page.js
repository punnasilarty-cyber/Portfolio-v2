"use client";

import { useEffect } from "react";
import { asset } from "../../components/Site";

// The editor opens over the home page; this address is kept for old bookmarks.
export default function Page() {
  useEffect(() => { location.replace(asset("#edit")); }, []);
  return <p className="p-24 text-center text-neutral-400">กำลังเปิดหน้าต่างแก้ไข…</p>;
}
