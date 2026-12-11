/* eslint-disable @next/next/no-html-link-for-pages -- home and rooms use separate root layouts, so these links load a full page on purpose */
import type { CSSProperties } from "react";
import { person, rooms, skills, type Project, type RoomSlug } from "@/data/site";
import { ArrowUpRight, Close, MenuIcon } from "./icons";
import { ToTop } from "./Home";
import RoomRuntime from "./RoomRuntime";

const css = (o: Record<string, string | number>) => o as CSSProperties;

function RoomNav({ current }: { current: number }) {
  // [label in the bar, label in the phone panel, target]
  const items: [string, string, string][] = [
    ["Home", "Home", "home"],
    ...skills.map((s, i): [string, string, string] => [s.short, s.title, `door:${i}`]),
    ["Experience", "Experience", "about"],
    ["Contact", "Contact", "contact"],
  ];
  const cur = (to: string) => (to === `door:${current}` ? { "aria-current": "page" as const } : {});
  return (
    <header className="rn" id="rn">
      <div className="rn__in">
        <nav aria-label="Primary">
          <ul>
            {items.map(([l, , to]) => (
              <li key={to}><button data-nav={to} {...cur(to)}>{l}</button></li>
            ))}
          </ul>
        </nav>
        <div className="rn__clock" aria-label="Local time">
          <span>Local time</span><b data-ftime="">—</b><span className="d">•</span><span className="d" data-fdate="" />
        </div>
        <button className="rn__menu" id="rnMenu" aria-expanded="false" aria-controls="rnPanel"><MenuIcon /><span>Menu</span></button>
      </div>
      <div className="rn__panel" id="rnPanel" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="rn__phead">
          <span className="rn__plbl">Menu</span>
          <button className="rn__pclose" id="rnClose" aria-label="Close menu"><Close /></button>
        </div>
        <div className="rn__plist">
          {items.map(([, l, to]) => <button key={to} data-nav={to} {...cur(to)}>{l}</button>)}
        </div>
        <p className="rn__pfoot">{person.name} — available for new work<br />{person.reply.replace("I reply", "Replies")}</p>
      </div>
    </header>
  );
}

function Info({ p, i }: { p: Project; i: number }) {
  const meta = <p className="card__meta"><span>{p.kind}</span></p>;
  return (
    <div className="card__info">
      {p.icon ? (
        <div className="app">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.icon} alt="" width={58} height={58} decoding="async" loading={i < 1 ? "eager" : "lazy"} />
          {meta}
        </div>
      ) : meta}
      <h2 id={`p${i}`}>{p.title}</h2>
      <p className="sub">{p.sub}</p>
      <p className="desc">{p.desc}</p>
      <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      {p.url ? (
        <a className="live" href={p.url} target="_blank" rel="noopener noreferrer">Visit live site <ArrowUpRight /></a>
      ) : (
        <span className="note">{p.note}</span>
      )}
    </div>
  );
}

/* eslint-disable @next/next/no-img-element -- tall screenshots are moved by script inside the device screen */
function Monitor({ p, i }: { p: Project; i: number }) {
  return (
    <div className="mon">
      <div className="mon__body">
        <div className="mon__screen">
          <img className="page" src={p.shot} alt={`${p.title}: full-page screenshot`} decoding="async" loading={i < 1 ? "eager" : "lazy"} />
        </div>
      </div>
      <div className="mon__neck" />
      <div className="mon__foot" />
    </div>
  );
}

const Sig = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
);
const Wifi = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.3-1.4A10.6 10.6 0 0 0 8 .3 10.6 10.6 0 0 0 .7 3.2L2 4.6a8.7 8.7 0 0 1 6-2.4Zm0 3.8c1.3 0 2.5.5 3.4 1.3l1.3-1.4A6.8 6.8 0 0 0 8 4.1a6.8 6.8 0 0 0-4.7 1.8l1.3 1.4C5.5 6.5 6.7 6 8 6Zm0 3.7c-.6 0-1.1.2-1.5.6L8 12l1.5-1.7c-.4-.4-.9-.6-1.5-.6Z" /></svg>
);
const Batt = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 27 12" fill="none"><rect x=".5" y=".5" width="22" height="11" rx="3.2" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="19" height="8" rx="2" fill="currentColor" /><path d="M24.5 4v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity=".45" /></svg>
);

function Phone({ p, i }: { p: Project; i: number }) {
  return (
    <div className="phone">
      <div className="phone__body">
        <i className="phone__btn l" style={{ top: "19%", height: "4%" }} />
        <i className="phone__btn l" style={{ top: "26%", height: "7.5%" }} />
        <i className="phone__btn l" style={{ top: "35%", height: "7.5%" }} />
        <i className="phone__btn r" style={{ top: "28%", height: "11%" }} />
        <div className="phone__screen">
          <img className="page" src={p.shot} alt={`${p.title}: app screens`} decoding="async" loading={i < 1 ? "eager" : "lazy"} />
          <div className="sbar"><span>9:41</span><span><Sig /><Wifi /><Batt /></span></div>
          <div className="island" />
        </div>
      </div>
    </div>
  );
}

function Stack({ projects, device, door }: { projects: Project[]; device: "monitor" | "phone"; door: string }) {
  return (
    <section className="stack" id="stack" aria-label="Projects" style={css({ "--door": door })}>
      {projects.map((p, i) => (
        <article key={p.title} className={i % 2 ? "card flip" : "card"} style={css({ "--i": i })} aria-labelledby={`p${i}`}>
          <span className="card__light" aria-hidden="true"><b /><i /></span>
          <span className="card__lamp" aria-hidden="true" />
          <div className="card__in">
            <Info p={p} i={i} />
            <div className="stage" aria-hidden="true">{device === "phone" ? <Phone p={p} i={i} /> : <Monitor p={p} i={i} />}</div>
          </div>
          <div className="card__dim" />
        </article>
      ))}
    </section>
  );
}

/* eslint-enable @next/next/no-img-element */

/* The end of a room: no footer, just the way out. A small arched door in this room's colour stands at the bottom;
   it rises into place as you reach it, light leaks round its edge, and pointing at it swings it open onto the light. */
function Exit({ door }: { door: string }) {
  return (
    <section className="exit" aria-labelledby="exitTitle" style={css({ "--door": door })}>
      <p className="exit__k">End of the room</p>
      <h2 className="exit__h t-serif" id="exitTitle">That&apos;s everything <em>in here</em>.</h2>
      <a className="exit__door" href="/#works">
        <span className="exit__arch" aria-hidden="true">
          <span className="exit__light" />
          <span className="exit__leaf"><i className="exit__knob" /></span>
        </span>
        <span className="exit__lbl">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to the doors
        </span>
      </a>
    </section>
  );
}

export default function Room({ slug }: { slug: RoomSlug }) {
  const room = rooms[slug];
  return (
    <>
      <div className="glow" aria-hidden="true" />
      <RoomNav current={room.i} />
      <main className="wrap">
        <div className="top"><a className="chip" href="/#works">← Back to the doors</a></div>
        <section className="intro">
          <h1>{room.title.split(" ").slice(0, -1).join(" ")} <em>{room.title.split(" ").at(-1)}</em></h1>
          <div><p>{room.intro}</p></div>
        </section>
        <Stack projects={room.projects} device={room.device === "phone" ? "phone" : "monitor"} door={skills[room.i].door} />
        <Exit door={skills[room.i].door} />
      </main>
      <ToTop inRoom />
      <RoomRuntime />
    </>
  );
}
