/**
 * Every word and number on the site comes from this file.
 * Anything marked DEMO is placeholder content: swap it for Ashek's real details before launch.
 */

export const person = {
  name: "Ashek Rabbani",
  first: "Ashek",
  eyebrow: "Head of Product at SeloraX",
  location: "Dhaka, Bangladesh",
  // DEMO: his real address. It is split so the page never contains it as plain text.
  email: ["hello", "ashekrabbani.dev"],
  reply: "I reply within one business day.",
  github: "https://github.com/ashekrabbani-dev",
  linkedin: "https://www.linkedin.com/in/ashekrabbani/",
  description:
    "Head of Product at SeloraX in Dhaka: real-time Bangla voice AI, the telephony and cloud platforms under it, and websites and apps for clients worldwide.",
};

/** The doors on the wall: also the flip calendar, the menus and the rooms. `short` and `sub` are the two lines of a menu tile. */
export const skills = [
  { slug: "web-developer", title: "Web Development", short: "Web", sub: "Development", role: "Web Developer", door: "#22304a", doorDark: "#1c2840", text: "#E8E4E0" },
  { slug: "app-developer", title: "App Development", short: "App", sub: "Development", role: "App Developer", door: "#4a3540", doorDark: "#3f2d37", text: "#E8E4E0" },
  { slug: "head-of-product", title: "Head of Product", short: "Product", sub: "SeloraX", role: "Head of Product", door: "#8a6a2c", doorDark: "#735823", text: "#F6F0E4" },
] as const;

/** What each door holds: shown beside the door on hover, under the swipe hint on phones. */
export const doorInfo: [string, string, string[]][] = [
  ["Web Development", "End to end, from sketch to live site", ["Discovery & planning", "UX & visual design", "Front-end & back-end development", "Technical SEO & performance", "Analytics, launch & ongoing support"]],
  ["App Development", "From the first idea to the app store", ["Product scoping & user flows", "Interface design", "Cross-platform development", "Device testing & store launch", "Analytics, monitoring & updates"]],
  ["Head of Product", "SeloraX · AI & automation", ["Real-time Bangla voice AI", "A multi-tenant telephony platform", "A self-hosted cloud on office hardware", "Commerce platform reliability", "Measured on production traffic"]],
];

export const heroBar = ["Available for freelance work", "Head of Product at SeloraX, Dhaka", "Scroll to explore"];

/** Career and education, newest first. `y` is the year the big counter rolls to.
 *  The first entry is real; DEMO: the older entries are still placeholders. */
export const story = [
  {
    y: "2026", when: "2026 — Now", title: "Head of Product, AI & Automation", org: "SeloraX, Dhaka · commerce tech",
    points: ["Designed and built Bangla voice AI on our own phone network, then cut each call turn from 1,719 to 1,113 ms.", "Built a self-hosted cloud that now runs about ten production services: 3,000+ commits across 18 repositories this year."],
  },
  {
    y: "2025", when: "Jan 2025 — Feb 2026", title: "Frontend developer", org: "Product studio, Dhaka",
    points: ["Built customer-facing dashboards in React and TypeScript for fintech and logistics clients.", "Turned Figma designs into a shared component library used across four products."],
  },
  {
    y: "2021", when: "Jan 2021 — Dec 2024", title: "BSc, Computer Science & Engineering", org: "University, Dhaka",
    points: ["Four years of computer science: where it all started, with code in the classroom and design on the side.", "Graduated with client projects already under way."],
  },
];

/** DEMO: the numbers on the ability card. */
export const cardStats = [
  ["Product & AI systems", 92],
  ["Web Development", 90],
  ["App Development", 78],
] as const;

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
    intro: "Web apps that run real businesses: self-serve calling, a chat inbox where AI sells, and the pipeline that ships them. Built end to end, from the database to the screen a merchant uses.",
    meta: "Web Developer",
    projects: [
      { kind: "Web app · SaaS", title: "Calling SaaS", sub: "A self-serve call center for small businesses", desc: "OTP sign-up, KYC and a wallet, a browser and mobile dialer, a call-flow builder, an AI agent editor and team permissions. I am its largest contributor.", tags: ["Browser & mobile dialer", "Call-flow builder", "AI agent editor"], shot: "/rooms/soon-calling.webp", note: "Assistant eval 72.7% → 92% · 396 commits" },
      { kind: "Web app · AI", title: "Omnichannel inbox", sub: "Chat inbox with an AI sales agent", desc: "Messenger, Instagram, WhatsApp and web chat in one inbox. The AI sells from the live catalog, and a deterministic check re-prices and stock-checks every order before it is placed.", tags: ["pgvector RAG", "Messenger", "WhatsApp"], shot: "/rooms/soon-inbox.webp", note: "364 commits over 3 repositories" },
      { kind: "Developer tool", title: "Release pipeline", sub: "One button from merge to deploy", desc: "Merge, then an AI diff review and a whole-tree malware scan, build, registry, version bump and deploy after approval, on a builder machine that runs only when needed. Built solo.", tags: ["Fastify", "GitHub App", "BuildKit"], shot: "/rooms/soon-release.webp", note: "AI review and malware scan on every release" },
    ] satisfies Project[],
  },
  "app-developer": {
    i: 1, device: "phone" as const, title: "App Development",
    intro: "Apps people open every day: a company's whole back office on the phone, and a personal AI that lives in the chat apps you already use.",
    meta: "App Developer",
    projects: [
      { kind: "Mobile & web app · Business", title: "Company OS", sub: "CRM, projects and accounting with an AI interface", desc: "CRM, projects, tickets, releases and double-entry accounting on web and mobile, with live co-editing. An MCP server turns every API route into a permission-aware AI tool. Sole author.", tags: ["Web & mobile", "MCP server", "Live co-editing"], shot: "/rooms/soon-os.webp", note: "93 models · ~385 routes · 157 commits" },
      { kind: "AI assistant · Chat", title: "Personal AI", sub: "An assistant on WhatsApp and Telegram", desc: "Reminders, accounting, memory, agents you build yourself, your own MCP servers, and AI phone calls made on your behalf. Lead author.", tags: ["WhatsApp", "Telegram", "MCP"], shot: "/rooms/soon-personal.webp", note: "About ৳0.27 per message · 130 commits" },
    ] satisfies Project[],
  },
  "head-of-product": {
    i: 2, device: "monitor" as const, title: "Head of Product",
    intro: "Head of Product, AI & Automation at SeloraX, a commerce-tech company in Dhaka. Real-time Bangla voice AI, the telephony platform it rides on, the commerce and chat products that use it, and the self-hosted cloud underneath: I designed each layer, wrote most of it and run it in production.",
    meta: "Head of Product at SeloraX",
    projects: [
      { kind: "Voice AI · Lead author", title: "Bangla voice AI", sub: "AI agents that call customers on our own phone network", desc: "A multi-tenant Asterisk telephony platform with billing, IVR and carrier failover, and a realtime voice gateway (speech to text, LLM, text to speech) with barge-in and mid-call provider failover. Agents now confirm orders, recover carts and take bookings for live merchants.", tags: ["Python", "Asterisk 22", "WebRTC"], shot: "/rooms/soon-voice.webp", note: "−35% turn latency: 1,719 → 1,113 ms" },
      { kind: "Infrastructure · Creator", title: "Self-hosted cloud", sub: "A DigitalOcean-style cloud on office hardware", desc: "VMs on macOS, KVM and Hyper-V, Docker apps with preview deploys, managed databases with point-in-time restore, S3-compatible buckets and a ~70-command CLI. About ten production services moved onto company-owned hardware.", tags: ["Go", "KVM", "mTLS"], shot: "/rooms/soon-cloud.webp", note: "VM throughput 3 → 80 Mbps after a NIC fix I found" },
      { kind: "Commerce · Core contributor", title: "Courier reliability", sub: "Fixing delivery for a multi-tenant commerce platform", desc: "Four courier integrations failed silently. I wrote a 208-issue audit, then shipped the fixes in nine flag-gated phases: signed webhooks, a duplicate-booking guard, a forward-only delivery state machine and a sync worker with circuit breakers.", tags: ["Node.js", "MySQL", "Feature flags"], shot: "/rooms/soon-courier.webp", note: "208 issues audited · 1,300+ commits" },
      { kind: "Security · Lead", title: "Supply-chain defense", sub: "Response to malware hidden in our repositories", desc: "Led the response when attackers hid payloads in repositories through compromised accounts. Built a variant-resistant scanner, a runtime watchdog and pre-checkout git hooks.", tags: ["Incident response", "Scanner", "Git hooks"], shot: "/rooms/soon-security.webp", note: "101 repositories audited · 3,500+ watchdog runs" },
    ] satisfies Project[],
  },
};

export type RoomSlug = keyof typeof rooms;
