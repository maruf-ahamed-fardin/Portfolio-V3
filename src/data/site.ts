/**
 * Every word and number on the site comes from this file.
 * Anything marked DEMO is placeholder content: swap it for Ashek's real details before launch.
 */

export const person = {
  name: "Ashek Rabbani",
  first: "Ashek",
  eyebrow: "AI & platform engineer",
  location: "Dhaka, Bangladesh",
  // DEMO: his real address. It is split so the page never contains it as plain text.
  email: ["hello", "ashekrabbani.dev"],
  reply: "I reply within one business day.",
  github: "https://github.com/ashekrabbani-dev",
  linkedin: "https://www.linkedin.com/in/ashekrabbani/",
  // the résumé the ability card offers for download: put the PDF at public/resume.pdf
  resume: "/resume.pdf",
  description:
    "AI & platform engineer in Dhaka: self-hosted cloud, commerce systems, AI products and the release and security tooling around them, plus websites and apps for clients worldwide.",
};

/** The doors on the wall: also the flip calendar, the menus and the rooms. `short` and `sub` are the two lines of a menu tile. */
export const skills = [
  { slug: "web-developer", title: "Web Development", short: "Web", sub: "Development", role: "Web Developer", door: "#22304a", doorDark: "#1c2840", text: "#E8E4E0" },
  { slug: "app-developer", title: "App Development", short: "App", sub: "Development", role: "App Developer", door: "#4a3540", doorDark: "#3f2d37", text: "#E8E4E0" },
  { slug: "ai-platform", title: "AI & Platform", short: "Platform", sub: "AI & Cloud", role: "Platform Engineer", door: "#8a6a2c", doorDark: "#735823", text: "#F6F0E4" },
] as const;

/** What each door holds: shown beside the door on hover, under the swipe hint on phones. */
export const doorInfo: [string, string, string[]][] = [
  ["Web Development", "End to end, from sketch to live site", ["Discovery & planning", "UX & visual design", "Front-end & back-end development", "Technical SEO & performance", "Analytics, launch & ongoing support"]],
  ["App Development", "From the first idea to the app store", ["Product scoping & user flows", "Interface design", "Cross-platform development", "Device testing & store launch", "Analytics, monitoring & updates"]],
  ["AI & Platform", "Systems I designed, built and run", ["A self-hosted cloud on own hardware", "Commerce platform reliability", "Release pipeline & supply-chain security", "Real-time AI agents", "Measured on production traffic"]],
];

export const heroBar = ["Available for freelance work", "AI & platform engineer, Dhaka", "Scroll to explore"];

/** Work experience, newest first: the systems shipped and what changed. `y` is the year the big counter rolls to. */
export const story = [
  {
    y: "2026", when: "Nov 2026", title: "Self-hosted cloud platform", org: "Creator & lead · Go, KVM, Hyper-V, Postgres 17",
    points: ["Built a control plane, host agents, console and a ~70-command CLI: VMs on macOS, KVM and Hyper-V, Docker apps with preview deploys, managed databases with point-in-time restore and S3-compatible buckets.", "Moved about ten production services onto company-owned hardware, and lifted VM throughput from 3 to 80 Mbps after tracking down a NIC offload fault."],
  },
  {
    y: "2026", when: "Oct — Dec 2026", title: "Company OS", org: "Sole author · Next.js, NestJS, Postgres, MCP",
    points: ["CRM, projects, tickets, releases and double-entry accounting on web and mobile, with live co-editing: 93 data models behind about 385 API routes.", "An MCP server turns every route into a permission-aware AI tool, so the team can run the company from a chat."],
  },
  {
    y: "2026", when: "Sep — Dec 2026", title: "Release pipeline & supply-chain defense", org: "Security lead · Fastify, GitHub App, BuildKit",
    points: ["Led the response when attackers hid payloads in repositories through compromised accounts: a variant-resistant scanner, a runtime watchdog and pre-checkout git hooks, across 101 repositories.", "Built a one-button pipeline from merge to deploy: AI diff review, a whole-tree malware scan, build, registry, version bump and approval."],
  },
  {
    y: "2026", when: "Jul — Dec 2026", title: "Real-time AI agents", org: "Lead author · Python, FastAPI, WebRTC",
    points: ["Designed a realtime gateway that chains speech, LLM and voice providers, with barge-in and failover between providers mid-conversation.", "Cut each conversational turn from 1,719 to 1,113 ms by measuring every vendor on production traffic."],
  },
  {
    y: "2026", when: "Mar — Dec 2026", title: "Commerce platform reliability", org: "Core contributor · Node.js, MySQL, Redis, Next.js",
    points: ["Wrote a 208-issue audit of four courier integrations, then shipped the fixes in nine flag-gated phases: signed webhooks, a duplicate-booking guard, a forward-only delivery state machine and a sync worker with circuit breakers.", "1,300+ commits across backend, admin, storefront and platform; stuck ready-to-ship orders fell from 488 to 340."],
  },
];

/** How the work gets done: shown under the experience timeline. */
export const approach: [string, string][] = [
  ["Spec first", "I write the specification before the code, so everyone agrees on the work before it exists."],
  ["Ship behind flags", "Risky changes go out in phases behind feature flags, each with a kill switch."],
  ["Snapshot, then migrate", "Every production migration starts with a snapshot and a dry run."],
  ["Measure on real traffic", "Choices between vendors and designs are settled on production numbers, not guesses."],
  ["AI agents on the team", "Coding agents do real work alongside me; I review and own every merge."],
  ["Own the whole stack", "From the router's NAT to the last pixel on the screen."],
];

/** The tools shipped to production, grouped. */
export const stack: [string, string[]][] = [
  ["Languages", ["TypeScript", "Python", "Go", "SQL", "Bash"]],
  ["Backend", ["Node.js", "NestJS", "Fastify", "Express", "Bun", "FastAPI"]],
  ["Frontend & mobile", ["Next.js", "React", "Tailwind", "Redux", "React Native", "Expo"]],
  ["Data", ["Postgres", "pgvector", "MySQL", "Redis", "Prisma", "BullMQ", "Inngest"]],
  ["AI", ["OpenAI", "Claude", "Gemini", "RAG", "MCP", "Realtime speech"]],
  ["Infrastructure", ["Docker", "KVM", "Hyper-V", "AWS", "Cloudflare", "Vercel", "WireGuard", "Caddy"]],
];

/** The ability card, set as a professional ID. Every detail is one the site already shows elsewhere
    (the story, the rooms and their notes), so the card never claims more than the pages do. */
export const idCard = {
  no: "AR · 2021 · 001",
  role: "AI & Platform Engineer · Dhaka",
  details: [
    ["Focus", "Platform · AI · Web & App"],
    ["Infrastructure", "~10 services on own cloud"],
    ["Core stack", "React · TS · Node · Python · Go"],
    ["Reliability", "208-issue courier audit"],
    ["Security", "101 repositories audited"],
    ["Shipped", "5 systems · 8 case studies"],
  ],
  // the back's QR code: LinkedIn, drawn ahead of time as one path on a 29 × 29 grid (version 3, level M)
  qr: { size: 29, d: "M0 0h7v1h-7zM8 0h4v1h-4zM13 0h2v1h-2zM18 0h1v1h-1zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM11 1h1v1h-1zM14 1h1v1h-1zM17 1h1v1h-1zM19 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h3v1h-3zM13 2h1v1h-1zM16 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h2v1h-2zM12 3h2v1h-2zM16 3h2v1h-2zM20 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h3v1h-3zM12 4h1v1h-1zM14 4h1v1h-1zM16 4h1v1h-1zM18 4h2v1h-2zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM11 5h2v1h-2zM17 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM11 7h1v1h-1zM13 7h1v1h-1zM0 8h1v1h-1zM3 8h6v1h-6zM10 8h3v1h-3zM14 8h5v1h-5zM21 8h1v1h-1zM24 8h1v1h-1zM26 8h3v1h-3zM1 9h1v1h-1zM3 9h2v1h-2zM7 9h3v1h-3zM12 9h4v1h-4zM17 9h4v1h-4zM23 9h2v1h-2zM26 9h2v1h-2zM0 10h1v1h-1zM4 10h4v1h-4zM9 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM15 10h1v1h-1zM20 10h1v1h-1zM22 10h2v1h-2zM26 10h1v1h-1zM1 11h1v1h-1zM4 11h1v1h-1zM8 11h2v1h-2zM12 11h1v1h-1zM15 11h3v1h-3zM19 11h2v1h-2zM22 11h1v1h-1zM25 11h1v1h-1zM28 11h1v1h-1zM0 12h2v1h-2zM4 12h1v1h-1zM6 12h2v1h-2zM10 12h3v1h-3zM15 12h1v1h-1zM20 12h1v1h-1zM22 12h2v1h-2zM28 12h1v1h-1zM0 13h2v1h-2zM5 13h1v1h-1zM7 13h1v1h-1zM9 13h1v1h-1zM14 13h5v1h-5zM22 13h1v1h-1zM24 13h5v1h-5zM1 14h7v1h-7zM10 14h2v1h-2zM13 14h1v1h-1zM15 14h1v1h-1zM18 14h4v1h-4zM23 14h1v1h-1zM26 14h1v1h-1zM28 14h1v1h-1zM0 15h4v1h-4zM5 15h1v1h-1zM7 15h3v1h-3zM11 15h2v1h-2zM15 15h2v1h-2zM20 15h5v1h-5zM26 15h1v1h-1zM28 15h1v1h-1zM2 16h3v1h-3zM6 16h4v1h-4zM11 16h4v1h-4zM19 16h2v1h-2zM25 16h1v1h-1zM0 17h1v1h-1zM3 17h2v1h-2zM8 17h2v1h-2zM12 17h2v1h-2zM15 17h1v1h-1zM18 17h3v1h-3zM24 17h1v1h-1zM26 17h2v1h-2zM0 18h3v1h-3zM4 18h1v1h-1zM6 18h1v1h-1zM8 18h5v1h-5zM15 18h1v1h-1zM19 18h2v1h-2zM25 18h1v1h-1zM28 18h1v1h-1zM0 19h2v1h-2zM7 19h2v1h-2zM11 19h1v1h-1zM13 19h1v1h-1zM16 19h1v1h-1zM18 19h2v1h-2zM22 19h5v1h-5zM0 20h3v1h-3zM4 20h1v1h-1zM6 20h2v1h-2zM10 20h1v1h-1zM12 20h2v1h-2zM15 20h13v1h-13zM8 21h2v1h-2zM11 21h2v1h-2zM14 21h2v1h-2zM17 21h2v1h-2zM20 21h1v1h-1zM24 21h2v1h-2zM0 22h7v1h-7zM8 22h1v1h-1zM10 22h1v1h-1zM14 22h2v1h-2zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h2v1h-2zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM16 23h2v1h-2zM19 23h2v1h-2zM24 23h1v1h-1zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h1v1h-1zM10 24h2v1h-2zM13 24h2v1h-2zM16 24h1v1h-1zM19 24h7v1h-7zM27 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h2v1h-2zM12 25h5v1h-5zM18 25h1v1h-1zM20 25h2v1h-2zM23 25h1v1h-1zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM10 26h2v1h-2zM13 26h1v1h-1zM15 26h1v1h-1zM18 26h1v1h-1zM21 26h1v1h-1zM23 26h2v1h-2zM26 26h3v1h-3zM0 27h1v1h-1zM6 27h1v1h-1zM11 27h1v1h-1zM13 27h1v1h-1zM15 27h2v1h-2zM23 27h1v1h-1zM25 27h2v1h-2zM28 27h1v1h-1zM0 28h7v1h-7zM8 28h4v1h-4zM13 28h4v1h-4zM19 28h2v1h-2zM22 28h1v1h-1zM24 28h2v1h-2z" },
} as const;

/** The hire-me questionnaire. The first budget entry is the minimum project size. */
export const hire = {
  services: [
    ["Website or web app", "Website or web app"],
    ["iOS or mobile app", "iOS or Android app"],
  ],
  // DEMO: prices
  budgets: {
    USD: ["$500", "Under $500", "$500 – $1,500", "$1,500 – $5,000", "$5,000 or more"],
    GBP: ["£400", "Under £400", "£400 – £1,200", "£1,200 – £4,000", "£4,000 or more"],
    BDT: ["৳50,000", "Under ৳50,000", "৳50,000 – ৳1.5 lakh", "৳1.5 – ৳5 lakh", "৳5 lakh or more"],
  },
};

export type Project = {
  kind: string;
  title: string;
  sub: string;
  desc: string;
  tags: string[];
  shot: string; // a tall screenshot that scrolls inside the device
  icon?: string; // app rooms only
  url?: string; // a live link, when there is one
  note?: string;
};

/** The web, app and product rooms hold real systems; their screens are "coming soon" panels until real screenshots are added. */
export const rooms = {
  "web-developer": {
    i: 0, device: "monitor" as const, title: "Web Development",
    intro: "Web apps that run real businesses: a chat inbox where AI sells, the delivery engine behind a commerce platform, and the pipeline that ships them. Built end to end, from the database to the screen a merchant uses.",
    meta: "Web Developer",
    projects: [
      { kind: "Web app · AI", title: "Omnichannel inbox", sub: "Chat inbox with an AI sales agent", desc: "Messenger, Instagram, WhatsApp and web chat in one inbox. The AI sells from the live catalog, and a deterministic check re-prices and stock-checks every order before it is placed.", tags: ["pgvector RAG", "Messenger", "WhatsApp"], shot: "/rooms/soon-inbox.webp", note: "364 commits over 3 repositories" },
      { kind: "Developer tool", title: "Release pipeline", sub: "One button from merge to deploy", desc: "Merge, then an AI diff review and a whole-tree malware scan, build, registry, version bump and deploy after approval, on a builder machine that runs only when needed. Built solo.", tags: ["Fastify", "GitHub App", "BuildKit"], shot: "/rooms/soon-release.webp", note: "AI review and malware scan on every release" },
      { kind: "AI · Lead author", title: "Real-time AI agents", sub: "Agents that listen, think and answer live", desc: "A realtime gateway that chains speech-to-text, an LLM and text-to-speech over WebSockets, with barge-in, speculative replies and failover between providers mid-conversation. Each provider was benchmarked on production traffic before it went in.", tags: ["Python", "FastAPI", "WebRTC"], shot: "/rooms/soon-voice.webp", note: "−35% turn latency: 1,719 → 1,113 ms" },
    ] satisfies Project[],
  },
  "app-developer": {
    i: 1, device: "phone" as const, title: "App Development",
    intro: "Apps people open every day: a company's whole back office on the phone, and a personal AI that lives in the chat apps you already use.",
    meta: "App Developer",
    projects: [
      { kind: "Mobile & web app · Business", title: "Company OS", sub: "CRM, projects and accounting with an AI interface", desc: "CRM, projects, tickets, releases and double-entry accounting on web and mobile, with live co-editing. An MCP server turns every API route into a permission-aware AI tool. Sole author.", tags: ["Web & mobile", "MCP server", "Live co-editing"], shot: "/rooms/soon-os.webp", note: "93 models · ~385 routes · 157 commits" },
      { kind: "AI assistant · Chat", title: "Personal AI", sub: "An assistant on WhatsApp and Telegram", desc: "Reminders, accounting, memory, agents you build yourself and your own MCP servers, all inside the chat apps you already use. Lead author.", tags: ["WhatsApp", "Telegram", "MCP"], shot: "/rooms/soon-personal.webp", note: "About ৳0.27 per message · 130 commits" },
    ] satisfies Project[],
  },
  "ai-platform": {
    i: 2, device: "monitor" as const, title: "AI & Platform",
    intro: "The layers under the products: a self-hosted cloud, the security that guards the code, and realtime AI agents. I designed each one, wrote most of it and run it in production.",
    meta: "AI & Platform Engineer",
    projects: [
      { kind: "Infrastructure · Creator", title: "Self-hosted cloud", sub: "A DigitalOcean-style cloud on office hardware", desc: "VMs on macOS, KVM and Hyper-V, Docker apps with preview deploys, managed databases with point-in-time restore, S3-compatible buckets and a ~70-command CLI. About ten production services moved onto company-owned hardware.", tags: ["Go", "KVM", "mTLS"], shot: "/rooms/soon-cloud.webp", note: "VM throughput 3 → 80 Mbps after a NIC fix I found" },
      { kind: "Commerce · Core contributor", title: "Courier reliability", sub: "Fixing delivery for a multi-tenant commerce platform", desc: "Four courier integrations failed silently. I wrote a 208-issue audit, then shipped the fixes in nine flag-gated phases: signed webhooks, a duplicate-booking guard, a forward-only delivery state machine and a sync worker with circuit breakers.", tags: ["Node.js", "MySQL", "Feature flags"], shot: "/rooms/soon-courier.webp", note: "208 issues audited · 1,300+ commits" },
      { kind: "Security · Lead", title: "Supply-chain defense", sub: "Response to malware hidden in our repositories", desc: "Led the response when attackers hid payloads in repositories through compromised accounts. Built a variant-resistant scanner, a runtime watchdog and pre-checkout git hooks.", tags: ["Incident response", "Scanner", "Git hooks"], shot: "/rooms/soon-security.webp", note: "101 repositories audited · 3,500+ watchdog runs" },
    ] satisfies Project[],
  },
};

export type RoomSlug = keyof typeof rooms;
