"use client";

import { useEffect } from "react";
import { skills } from "@/data/site";

declare global {
  interface Window { __roomInit?: boolean }
}

export default function RoomRuntime() {
  useEffect(() => {
    if (window.__roomInit) return;
    window.__roomInit = true;
    import("@/runtime/room").then(({ initRoom }) => initRoom({ slugs: skills.map((s) => s.slug) }));
  }, []);
  return null;
}
