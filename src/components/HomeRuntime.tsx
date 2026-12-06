"use client";

import { useEffect } from "react";
import { doorInfo, hire, person, skills } from "@/data/site";

declare global {
  interface Window { __homeInit?: boolean }
}

/** Runs the page's behaviour once the server-rendered markup is on screen. */
export default function HomeRuntime() {
  useEffect(() => {
    if (window.__homeInit) return; // React runs effects twice in development
    window.__homeInit = true;
    import("@/runtime/home").then(({ initHome }) =>
      initHome({
        name: person.name,
        first: person.first,
        email: person.email,
        roles: skills.map((s) => s.role),
        titles: skills.map((s) => s.title),
        slugs: skills.map((s) => s.slug),
        info: doorInfo,
        budgets: hire.budgets,
      }),
    );
  }, []);
  return null;
}
