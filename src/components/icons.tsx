import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { "data-h"?: string; "data-hs"?: string; "data-ht"?: string };

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const MenuIcon = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...line} {...p}><path d="M4 6h16M4 12h16M4 18h16" /></svg>
);
export const ArrowRight = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...line} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ArrowUpRight = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...line} {...p}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const ArrowUp = (p: P) => (
  <svg viewBox="0 0 24 24" {...line} aria-hidden="true" {...p}><path d="M12 19V5M6 11l6-6 6 6" /></svg>
);
export const ArrowLeft = (p: P) => (
  <svg viewBox="0 0 24 24" {...line} aria-hidden="true" {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const Download = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...line} {...p}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
);
export const Close = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...line} {...p}><path d="M4 4l16 16M20 4 4 20" /></svg>
);
export const Close2 = (p: P) => (
  <svg viewBox="0 0 24 24" {...line} aria-hidden="true" {...p}><path d="M5 5l14 14M19 5 5 19" /></svg>
);
export const Spark = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 48 48" fill="currentColor" {...p}>
    <path d="M24 2c2.2 13.8 7.9 19.6 22 22-14.1 2.4-19.8 8.2-22 22-2.2-13.8-7.9-19.6-22-22 14.1-2.4 19.8-8.2 22-22Z" />
  </svg>
);
export const Rewind = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...line} strokeWidth={1.8} {...p}>
    <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" />
  </svg>
);
export const Ring = () => (
  <svg className="ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" /></svg>
);
export const HomeIcon = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...line} strokeWidth={1.8} {...p}>
    <path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9v11h13V9" /><path d="M10 20v-3.5a2 2 0 0 1 4 0V20" />
  </svg>
);
export const LinkedInIcon = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zm1.78 13.02H3.56V9h3.56v11.45z" />
  </svg>
);
export const GitHubIcon = (p: P) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.31-5.47-1.34-5.47-5.94 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .3" />
  </svg>
);
