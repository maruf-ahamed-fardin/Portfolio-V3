/* eslint-disable @next/next/no-html-link-for-pages -- home and rooms use separate root layouts, so these links load a full page on purpose */
import type { CSSProperties } from "react";
import { approach, hire, heroBar, idCard, person, skills, stack, story } from "@/data/site";
import { CopyEmail, DhakaClockFace, DhakaStatus, DhakaTime, FooterFx, MessageForm } from "./FooterContact";
import { ArrowRight, ArrowUp, ArrowUpRight, Close, Close2, Download, GitHubIcon, HomeIcon, LinkedInIcon, Rewind, Ring, Spark } from "./icons";

const css = (o: Record<string, string | number>) => o as CSSProperties;

/* The loader is Ashek's double door. A gold dot drops, becomes "!", flips into the "i" of his surname and writes his
   name; light leaks through the seam, the door opens onto the hero, and "Ashek." flies into "Hi, I'm Ashek." */
function Loader() {
  const [first, ...rest] = person.name.split(" ");
  const last = rest.join(" ");
  const stem = last.endsWith("i") ? last.slice(0, -1) : last;       // the surname's final "i" is drawn in gold
  return (
    <div className="loader" id="loader" aria-hidden="true">
      <div className="ld__leaves">
        <div className="ld__leaf ld__leaf--l" id="ldLeafL"><i className="ld__shade" /></div>
        <div className="ld__leaf ld__leaf--r" id="ldLeafR"><i className="ld__shade" /></div>
      </div>
      <div className="ld__seam" id="ldSeam" />
      <div className="ld__glow" id="ldGlow" />
      <div className="ld__stage">
        <span className="ld__word" id="ldWord">
          {[...first].map((c, k) => (
            <span key={`f${k}`} className="ld__l" {...(k === first.length - 1 ? { id: "ldK" } : {})}>{c}</span>
          ))}
          <span className="ld__sp" />
          {[...stem].map((c, k) => (
            <span key={`l${k}`} className="ld__l ld__r">{c}</span>
          ))}
          <span className="ld__i" id="ldI"><i className="ld__dot" id="ldDot"><span className="ld__stem" id="ldStem" /></i></span>
        </span>
      </div>
    </div>
  );
}


/* Primary nav: a little spiral-bound pad, a sibling of the flip calendar in the hero: the same cardstock, the same
   wire rings and punched holes, the same black stand behind it. Its top page holds who he is and the links. Point at
   "Work" (or click it, or press Enter on it) and that page flips up over the rings the way the calendar turns, onto the
   page underneath: the rooms, each a little door that swings open as you point at it.
   On phones the pad keeps just the name and a Menu button that opens the full-screen menu. */

const RINGS = 16;
const Holes = () => <span className="isl__holes" aria-hidden="true">{Array.from({ length: RINGS }, (_, k) => <i key={k} />)}</span>;

function Header() {
  return (
    <header className="hdr rv">
      <div className="shell hdr__in">
        <div className="isl" id="isl">
          <span className="isl__stand" aria-hidden="true" />
          <div className="isl__pad">
            <nav className="isl__under" id="islIn" aria-label="Rooms">
              <Holes />
              <span className="isl__rlbl" aria-hidden="true">The <em>rooms</em></span>
              <ul className="isl__rooms">
                {skills.map((s, i) => (
                  <li key={s.slug} style={css({ "--c": s.door, "--k": i })}>
                    <button className="isl__room" data-door={String(i)}>
                      <i className="isl__arch" aria-hidden="true" />
                      <span className="isl__no" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                      <span>{s.short}<span className="sr-only">{s.title.startsWith(s.short) ? s.title.slice(s.short.length) : `, ${s.title}`}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
              <span className="isl__shade" aria-hidden="true" />
            </nav>
            <div className="isl__leaf">
              <div className="isl__face">
                <Holes />
                <button className="isl__me" data-go="home" aria-label={`${person.name}, back to the top`}>
                  <span className="isl__mono" aria-hidden="true">{person.name[0]}<i /></span>
                  <span className="isl__name">{person.name}</span>
                </button>
                <span className="isl__ok"><i aria-hidden="true" /><span>Available</span></span>
                <div className="isl__links">
                  <button className="isl__pull" id="menuBtn" data-pull="" aria-expanded="false" aria-controls="navm">
                    <span className="isl__work">Work</span><span className="isl__menu">Menu</span>
                    <svg className="isl__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 14l5-5 5 5" /></svg>
                  </button>
                  <button data-go="home">Home</button>
                  <button data-go="about">Experience</button>
                  <button className="isl__cta" data-contact=""><i aria-hidden="true" />Contact<ArrowUpRight /></button>
                </div>
              </div>
              <div className="isl__rear" aria-hidden="true"><Holes /></div>
            </div>
          </div>
          <span className="isl__rings" aria-hidden="true">{Array.from({ length: RINGS }, (_, k) => <i key={k} />)}</span>
          <span className="isl__ink" aria-hidden="true" />
        </div>
        <div className="chip clock hdr__time" aria-label="Local time">
          <span className="clock__face" aria-hidden="true"><i className="clock__h" /><i className="clock__m" /></span>
          <span className="clock__lbl">Local time</span>
          <span className="clock__time tnum" data-time="">9:41am</span>
          <span className="clock__sep" aria-hidden="true" />
          <span className="clock__date" data-date="">6 December, 2026</span>
          <span className="clock__ds" data-dshort="">6 Dec</span>
        </div>
      </div>
    </header>
  );
}

function Cord() {
  return (
    <div className="cord" id="cord">
      <canvas className="cord__cv" aria-hidden="true" />
      <button className="cord__hit" id="cordHit" role="switch" aria-checked="false" aria-label="Dark mode (pull the cord)" />
    </div>
  );
}

/* A social link in the hero. On hover the brand colour floods in from where the pointer entered (and drains out
   where it leaves), the icon badge flips over like a coin and an arrow slides in. */
function Social({ href, label, icon, kind }: { href: string; label: string; icon: React.ReactNode; kind: "li" | "gh" }) {
  return (
    <a className={`soc soc--${kind}`} href={href} target="_blank" rel="noopener noreferrer">
      <span className="soc__fill" aria-hidden="true" />
      <span className="soc__badge" aria-hidden="true">{icon}</span>
      <span className="soc__lbl">{label}<span className="sr-only"> (opens in a new tab)</span></span>
      <ArrowUpRight className="soc__arr" />
    </a>
  );
}

function Hero() {
  const roles = skills.map((s) => s.role.toLowerCase());
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="hero__vig" aria-hidden="true" />
      <div className="hero__stage">
        <div className="fig" id="fig">
          {/* eslint-disable-next-line @next/next/no-img-element -- the hero portrait, sized and placed by CSS */}
          <img id="figBase" src="/img/figure-colour.webp" alt="" decoding="async" fetchPriority="high" aria-hidden="true" />
          <button className="fig__card" id="holoOpen" aria-haspopup="dialog" aria-controls="holo">My ability card</button>
        </div>
      </div>
      <div className="shell hero__content">
        <div className="hero__left">
          <p className="eyebrow rv" style={css({ "--d": "200ms" })}>{person.eyebrow}</p>
          <h1 className="h1">
            <span className="sr-only">Hi, I&apos;m {person.first}. I am a {roles.slice(0, -1).join(", ")} and {roles.at(-1)}.</span>
            <span aria-hidden="true">
              <span className="line"><span style={css({ "--d": "250ms" })}><span className="hhi" id="heroHi">Hi, I&apos;m&nbsp;</span><span className="hname" id="heroName">{person.first}<span className="hdot">.</span></span></span></span>{" "}
              <span className="line"><span className="soft" style={css({ "--d": "370ms" })}>I am a</span></span>{" "}
              <span className="cal-line">
                <span className="cal rv" id="cal" style={css({ "--d": "520ms" })}>
                  <span className="cal__body">
                    <span className="cal__stand" />
                    <span className="cal__stack">
                      <span className="cal__back"><span className="cal__holes" /></span>
                      <span className="cal__page" data-under="">
                        <span className="cal__holes" /><span className="cal__word" /><span className="cal__no" /><span className="cal__shade" />
                      </span>
                      <span className="cal__leaf">
                        <span className="cal__face">
                          <span className="cal__holes" /><span className="cal__word" /><span className="cal__no" /><span className="cal__shade" />
                        </span>
                        <span className="cal__rear"><span className="cal__holes" /></span>
                      </span>
                    </span>
                    <span className="cal__rings" />
                  </span>
                  <span className="cal__measure" />
                </span>
              </span>
            </span>
          </h1>
          <div className="ctas rv" style={css({ "--d": "750ms" })}>
            <Social kind="li" href={person.linkedin} label="LinkedIn" icon={<LinkedInIcon />} />
            <Social kind="gh" href={person.github} label="GitHub" icon={<GitHubIcon />} />
          </div>
        </div>
      </div>
      <div className="shell hero__bar rv">
        <span>{heroBar[0]}</span>
        <span className="mid">{heroBar[1]}</span>
        <span className="scroll">{heroBar[2]} <i aria-hidden="true">↓</i></span>
      </div>
    </section>
  );
}

function Doors() {
  return (
    <section id="works" className="doors" aria-labelledby="doorsTitle" style={css({ "--n": skills.length })}>
      <div className="doors__tex" aria-hidden="true" />
      <div className="doors__pin">
        <div className="shell doors__wall">
          <h2 className="sr-only" id="doorsTitle">My work, one door per discipline</h2>
          <p className="paint" aria-hidden="true">Magic happens <br className="mbr" />behind the <em>doors</em></p>
          <p className="doors__hint" aria-hidden="true">Swipe along the wall</p>
          <div className="dinfo" id="dinfo" aria-live="polite">
            <h3 className="dinfo__h" />
            <p className="dinfo__t" />
            <ul className="dinfo__p" />
          </div>
          <p className="doors__dots" aria-hidden="true">
            {skills.map((s, i) => <i key={s.slug} className={i === 0 ? "on" : undefined} />)}
          </p>
          <ul className="doors__row">
            {skills.map((s, i) => (
              <li key={s.slug} className="unit" style={css({ "--i": i, "--door": s.door, "--door-dk": s.doorDark })}>
                <button className="doorway" aria-label={`Open the ${s.role} door`}>
                  <span className="casing" />
                  <span className="opening">
                    <span className="room" />
                    <span className="spill" />
                    <span className="door">
                      <span className="door__flute" />
                      <span className="plate">{s.role}</span>
                      <span className="handle"><span className="handle__lever" /><span className="handle__lock" /></span>
                      <span className="door__shade" />
                      <span className="leak" />
                    </span>
                    <span className="sill" />
                  </span>
                  <span className="pool" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="doors__floor" aria-hidden="true" />
      </div>
    </section>
  );
}

function Story() {
  return (
    <section id="about" className="story" aria-labelledby="storyTitle" style={css({ "--n": story.length })}>
      <div className="story__amb" aria-hidden="true">{story.map((c) => <i key={c.when} />)}</div>
      <div className="story__track">
        <div className="story__pin">
          <div className="shell story__stage">
            <div className="story__clock">
              <canvas className="story__bg" aria-hidden="true" />
              <p className="eyebrow">Experience</p>
              <h2 className="story__h" id="storyTitle">What I&apos;ve been <em>building</em>.</h2>
              <div className="story__yr" aria-hidden="true">
                {[0, 1, 2, 3].map((k) => (
                  <span key={k} className="dg">
                    <span className="dg__c">{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <i key={d}>{d}</i>)}</span>
                  </span>
                ))}
              </div>
              <p className="story__when" aria-hidden="true">{story[0].when}</p>
              <div className="story__meter" aria-hidden="true">
                <Rewind className="story__rw" />
                <span className="story__count">01</span>
                <span className="story__of">/ {String(story.length).padStart(2, "0")}</span>
                <i className="story__bar"><b /></i>
              </div>
            </div>
            <div className="story__line">
              <span className="story__rail" aria-hidden="true" />
              <span className="story__ttrack" aria-hidden="true"><span className="story__tail" /></span>
              <span className="story__dtrack" aria-hidden="true"><span className="story__dot" /></span>
              <ol className="story__list">
                {story.map((c, i) => (
                  <li key={c.when} className={i === 0 ? "ch ch--now" : "ch"} data-y={c.y} data-when={c.when}>
                    <p className="ch__date">{c.when}</p>
                    <h3 className="ch__t">{c.title}</h3>
                    <p className="ch__org">{c.org}</p>
                    <ul className="ch__b">{c.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Craft() {
  return (
    <section className="craft" aria-labelledby="craftTitle">
      <div className="shell craft__in">
        <div className="craft__how">
          <p className="eyebrow">How I work</p>
          <h2 className="craft__h" id="craftTitle">Built to <em>last</em>.</h2>
          <ol className="craft__list">
            {approach.map(([t, d], i) => (
              <li key={t}>
                <span className="craft__no">{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{t}</h3><p>{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="craft__stack">
          <p className="eyebrow">Stack</p>
          <dl>
            {stack.map(([group, items]) => (
              <div key={group} className="craft__g">
                <dt>{group}</dt>
                <dd><ul>{items.map((it) => <li key={it}>{it}</li>)}</ul></dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ inRoom = false }: { inRoom?: boolean }) {
  const nav = (attr: string, value: string) => ({ [inRoom ? "data-nav" : attr]: value });
  return (
    <div className="sfw">
      <footer className="fx" id="contact-footer" aria-labelledby="ftTitle">
        <div className="fx__bg" aria-hidden="true">
          <i className="fx__spot" />
          <i className="fx__grain" />
        </div>

        <div className="fx__in">
          <div className="fx__top">
            <div className="fx__intro" data-r="">
              <DhakaStatus />
              <h2 className="fx__h" id="ftTitle">Have a project in mind?<span>Let&apos;s build it <em>together</em>.</span></h2>
              <p className="fx__p">
                Websites, apps, interfaces and brand design, from the first sketch to launch. Tell me about it and I&apos;ll reply with questions, a plan and a price.
              </p>
              <ul className="fx-meta">
                <li className="mail"><CopyEmail parts={person.email} /></li>
                <li><DhakaClockFace /><span><b><DhakaTime /></b> in Dhaka</span></li>
              </ul>
            </div>

            <div className="fx-msg" data-r="">
              <div className="fx-msg__head">
                <span className="ft-ava" aria-hidden="true"><i /></span>
                <div>
                  <p className="fx-msg__t">Message {person.first}</p>
                  <p className="fx-msg__s">Straight to my inbox · replies within a day</p>
                </div>
              </div>
              <MessageForm
                first={person.first}
                emailParts={person.email}
                services={["Website", "Mobile app"]}
                budgets={[]}
              />
            </div>
          </div>

          <div className="fx__bar">
            <a className="fx__brand" href="/" {...nav("data-go", "home")}>
              <span className="fx__mark" aria-hidden="true">AR</span>
              <b>{person.name}</b>
            </a>
            <div className="ft__bot">
              <span>© <span data-fyear="">2026</span></span>
              <button {...nav("data-go", inRoom ? "top" : "home")} aria-label="Back to top"><ArrowUp /></button>
            </div>
          </div>
        </div>
        <FooterFx />
      </footer>
    </div>
  );
}

export function ToTop({ inRoom = false }: { inRoom?: boolean }) {
  return (
    <button className="totop" {...(inRoom ? { "data-nav": "top" } : { "data-go": "home" })} aria-label="Back to top">
      <Ring />
      <ArrowUp className="ar" />
      <span className="lbl">Back to top</span>
    </button>
  );
}

/* The phone menu: the doors as big tiles in their own colours, two quiet links, and Hire me
   where the thumb already is. A night panel in dark mode, warm paper in light. */
function NavMenu() {
  return (
    <div className="navm" id="navm" role="dialog" aria-modal="true" aria-label="Menu" hidden>
      <div className="navm__bg" aria-hidden="true"><i className="g g1" /><i className="g g2" /><i className="g g3" /><i className="navm__grain" /></div>
      <div className="shell navm__top">
        <span className="navm__name">{person.name}</span>
        <button className="navm__x" id="navClose" aria-label="Close menu"><Close /></button>
      </div>
      <nav className="shell navm__nav" aria-label="Menu">
        <p className="navm__lbl" style={css({ "--d": "60ms" })}>Work</p>
        <ul className="navm__doors" style={css({ "--n": skills.length })}>
          {skills.map((s, i) => (
            <li key={s.slug} style={css({ "--d": `${100 + i * 55}ms`, "--c": s.door, "--t": s.text })}>
              <button className="navm__item navm__door" data-i={i + 1}>
                <ArrowUpRight className="navm__arr" />
                <i className="navm__knob" aria-hidden="true" />
                <span className="navm__dt">{s.short}<small>{s.sub}</small></span>
              </button>
            </li>
          ))}
        </ul>
        <ul className="navm__links">
          <li style={css({ "--d": "340ms" })}><button className="navm__item navm__link" data-i={0}><HomeIcon /><span>Home</span></button></li>
          <li style={css({ "--d": "380ms" })}><button className="navm__item navm__link" data-i={skills.length + 1}><Rewind /><span>Experience</span></button></li>
        </ul>
      </nav>
      <div className="shell navm__bot" style={css({ "--d": "420ms" })}>
        <p className="navm__now"><i aria-hidden="true" />Available · <span data-navtime="" /> in Dhaka</p>
        <button className="navm__hire" id="navStart">Hire me<ArrowRight /></button>
      </div>
    </div>
  );
}

function AbilityCard() {
  const alt = `${person.name}'s professional ID: ${idCard.role}. ` +
    idCard.details.map(([l, v]) => `${l}: ${v.replaceAll(" · ", ", ")}`).join(". ") + ". Available for freelance work.";
  return (
    <div className="holo" id="holo" role="dialog" aria-modal="true" aria-label={`${person.first}'s ability card`} hidden>
      <div className="holo__ld" id="holoLd" aria-hidden="true">
        <div className="cl" aria-hidden="true">
          <p className="cl__name">{person.name}</p>
          <div className="cl__line"><i /></div>
          <p className="cl__row"><span>Loading the card</span><b id="holoPct">0%</b></p>
        </div>
      </div>
      <div className="holo__lite" id="holoLite" hidden>
        <p className="sr-only" id="hcDesc">{alt}</p>
        <button className="hc" id="hc" aria-label="Flip the card" aria-describedby="hcDesc">
          <i className="hc__aura" />
          <span className="hc__in" aria-hidden="true">
            {/* the front: the footer's matte panel and light, drawn in CSS and sized off its own width */}
            <span className="hc__face hc__front">
              <span className="hc__bg"><i className="g g1" /><i className="g g2" /><i className="g g3" /><i className="hc__spot" /><i className="hc__grain" /></span>
              <span className="hf">
                <span className="hf__meta"><span>{idCard.no}</span><span>Professional ID</span><span>Valid · 2026</span></span>
                <span className="hf__name">{person.name}</span>
                <span className="hf__win">
                  <span className="hf__clip"><i className="hf__field" /><i className="hf__rings" /></span>
                  <span className="hf__fig">
                    {/* eslint-disable-next-line @next/next/no-img-element -- decoded on demand when the card opens */}
                    <img src="/card/win_sub.webp" loading="lazy" alt="" decoding="async" />
                  </span>
                  <i className="hf__crop" />
                  <span className="hf__cap"><i />ID photo</span>
                  <span className="hf__cap hf__cap--r">Dhaka · GMT+6</span>
                </span>
                <span className="hf__role"><span>{idCard.role}</span><span className="hf__ok"><i />Available</span></span>
                <span className="hf__grid">
                  {idCard.details.map(([label, v]) => (
                    <span key={label} className="hf__d"><small>{label}</small>{v}</span>
                  ))}
                </span>
                <span className="hf__foot">
                  <span className="hf__sig"><b>{person.name}</b><small>Holder&apos;s signature</small></span>
                  <span className="hf__in"><small>LinkedIn</small>in/ashekrabbani</span>
                  {/* the résumé, where the seal was: tapping it downloads instead of flipping (home.js). The real,
                      focusable link is #holoCv below, since the card face is drawn inside the flip button */}
                  <span className="hf__seal hf__cv"><Download /><b>CV</b></span>
                </span>
              </span>
              <i className="hc__rim" />
            </span>
            <span className="hc__face hc__back">
              <span className="hc__bg"><i className="g g1" /><i className="g g2" /><i className="g g3" /><i className="hc__spot" /><i className="hc__grain" /></span>
              <span className="hb__rings"><i /><i /><i /><i /></span>
              <span className="hb__qr">
                <svg viewBox={`-2 -2 ${idCard.qr.size + 4} ${idCard.qr.size + 4}`} shapeRendering="crispEdges"><path d={idCard.qr.d} /></svg>
              </span>
              <span className="hb__c">Scan to connect</span><span className="hb__c hb__c--r">{idCard.no}</span>
              <span className="hb__bot"><b>{person.name}</b><span>Platform · Web · App</span></span>
              <i className="hc__rim" />
            </span>
          </span>
        </button>
        <p className="hc__hint"><span className="hc__hm">Move across the card</span><span className="hc__ht">Tilt or drag it</span> · tap to flip</p>
      </div>
      <a className="holo__cv" id="holoCv" href={person.resume} download={`${person.name} résumé.pdf`}><Download />Download résumé</a>
      <button className="holo__x" id="holoClose"><Close2 />Close</button>
    </div>
  );
}

function Choice({ name, value, label, q }: { name: string; value: string; label: string; q?: boolean }) {
  return (
    <label className={q ? "qc qc--q" : "qc"}>
      <input type="radio" name={name} value={value} />
      <span>{label}</span>
    </label>
  );
}

function RequestModal() {
  const b = hire.budgets.USD;
  return (
    <div className="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle" hidden>
      <div className="modal__panel" id="mPanel">
        <button className="x-btn" id="mClose" aria-label="Close"><Close /></button>
        <div id="mForm">
          <div className="mhead">
            <p>Hire me</p>
            <h2 id="mTitle">Tell me what you need <em>built</em>.</h2>
            <small className="qz__min">Five quick questions. Projects start at <b id="qzMin">{b[0]}</b>.</small>
          </div>
          <form className="mform" id="reqForm" name="contact" method="POST" action="/" noValidate>
            <input type="hidden" name="subject" id="f-subject" defaultValue="New enquiry" />
            <input type="hidden" name="fit" id="f-fit" />
            <input type="hidden" name="budget_label" id="f-budget-label" />
            <p className="mform__hp" aria-hidden="true"><label>Leave this empty <input name="company" tabIndex={-1} autoComplete="off" /></label></p>
            <div className="qz__top" aria-hidden="true"><span id="qzStep">1 of 5</span><span className="qz__bar"><i id="qzBar" /></span></div>
            <fieldset className="qz" data-step="1">
              <legend tabIndex={-1}>What do you need?</legend>
              {hire.services.map(([v, l]) => <Choice key={v} name="service" value={v} label={l} />)}
              <Choice name="service" value="question" label="I have a question about this website" q />
            </fieldset>
            <fieldset className="qz" data-step="2" hidden>
              <legend tabIndex={-1}>What&apos;s your budget for this project?</legend>
              <div className="cur" role="radiogroup" aria-label="Currency">
                {[["USD", "USD $"], ["GBP", "GBP £"], ["BDT", "BDT ৳"]].map(([v, l]) => (
                  <label key={v}><input type="radio" name="currency" value={v} /><span>{l}</span></label>
                ))}
              </div>
              {["under", "1", "2", "3"].map((v, k) => (
                <label key={v} className="qc"><input type="radio" name="budget" value={v} /><span data-b={k}>{b[k + 1]}</span></label>
              ))}
            </fieldset>
            <fieldset className="qz" data-step="3" hidden>
              <legend tabIndex={-1}>When do you want to start?</legend>
              <Choice name="timeline" value="Within a month" label="Within a month" />
              <Choice name="timeline" value="In 1 to 3 months" label="In 1 to 3 months" />
              <Choice name="timeline" value="Flexible" label="I'm flexible" />
              <Choice name="timeline" value="Just exploring" label="Just exploring for now" />
            </fieldset>
            <fieldset className="qz" data-step="4" hidden>
              <legend tabIndex={-1}>Who is this for?</legend>
              <Choice name="client_type" value="Established business" label="An established business" />
              <Choice name="client_type" value="Startup" label="A startup" />
              <Choice name="client_type" value="Agency" label="An agency, for one of its clients" />
              <Choice name="client_type" value="Personal project" label="A personal project" />
            </fieldset>
            <fieldset className="qz" data-step="5" hidden>
              <legend tabIndex={-1}>Last step: how do I reach you?</legend>
              <label htmlFor="f-name"><span>Name</span><input id="f-name" name="name" type="text" required maxLength={80} placeholder="Your name" autoComplete="name" /></label>
              <label htmlFor="f-email"><span>Work email</span><input id="f-email" name="email" type="email" required maxLength={120} placeholder="you@company.com" autoComplete="email" /></label>
              <label htmlFor="f-phone"><span>Phone</span><input id="f-phone" name="phone" type="tel" required maxLength={20} minLength={7} pattern="[\d\s\-\+\(\)]{7,20}" placeholder="+880 1712 345678" autoComplete="tel" title="Phone number with country code" /></label>
              <label htmlFor="f-site"><span>Company or website <em>(optional)</em></span><input id="f-site" name="website" type="text" maxLength={160} placeholder="yourcompany.com" autoComplete="organization" /></label>
              <label htmlFor="f-project"><span>About the project</span><textarea id="f-project" name="project" rows={4} required minLength={40} maxLength={1500} placeholder="What are you building, and what should it achieve? Links help." /></label>
            </fieldset>
            <p className="qz__err" id="qzErr" role="alert" />
            <div className="mform__bot">
              <button type="button" className="qz__back" id="mBack" hidden>Back</button>
              <small id="mReply">{person.reply}</small>
              <button type="submit" className="pill pill--dark pill--arrow" id="mSend">
                <span className="pill__in" data-h="s 1 1.04" data-hs="320 18" data-ht=".pill">
                  <span id="mSendLbl">Write the email</span>
                  <span className="pill__badge"><ArrowUpRight data-h="x 0 2|y 0 -2" data-hs="320 18" data-ht=".pill" /></span>
                </span>
              </button>
            </div>
          </form>
        </div>
        <div className="msuccess" id="mSuccess" role="status" aria-live="polite" hidden>
          <div className="msuccess__badge"><Spark /></div>
          <h2 id="mOkT">Almost there</h2>
          <p id="mOkP">Your email app has opened with your message ready to go. Press send there and I&apos;ll reply within one business day.</p>
          <p className="msuccess__alt">Email app didn&apos;t open? Write to <a data-mail="" href="#contact">my email</a>.</p>
          <button className="pill pill--dark" id="mDone"><span className="pill__in" data-h="s 1 1.04" data-hs="320 18" data-ht=".pill">Close</span></button>
        </div>
        <div className="msuccess" id="mStop" role="status" aria-live="polite" hidden>
          <h2 id="mStopT" tabIndex={-1}>Thanks for asking</h2>
          <p id="mStopP" />
          <div className="qz__stopbtns">
            <button type="button" className="qz__back" id="mStopBack">Change my answer</button>
            <button className="pill pill--dark" id="mStopClose"><span className="pill__in" data-h="s 1 1.04" data-hs="320 18" data-ht=".pill">Close</span></button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Loader />
      <Header />
      <Cord />
      <main id="main">
        <Hero />
        <Doors />
        <Story />
        <Craft />
      </main>
      <SiteFooter />
      <ToTop />
      <div className="door-cursor" id="doorCursor" aria-hidden="true">Click to enter</div>
      <div className="veil" id="veil" aria-hidden="true" hidden />
      <div className="shade" id="shade" aria-hidden="true" hidden />
      <div className="passage" id="passage" aria-hidden="true" hidden />
      <div className="wallv" id="wallv" />
      <NavMenu />
      <AbilityCard />
      <RequestModal />
    </>
  );
}


