/* eslint-disable */
// @ts-nocheck
// The home page's behaviour: loader, pull cord, flip calendar, colour reveal, doors, story, card, form.
export async function initHome(cfg){
  // React resets <html> attributes while hydrating: put back what the early head script set
  { const d = document.documentElement;
    try { if (localStorage.getItem('ashek-mode') === 'dark') d.dataset.mode = 'dark'; } catch (e) {}
    if (window.__weak) d.classList.add('lite');
    if (/[?&]embed(=|&|$)/.test(location.search)) d.classList.add('embed'); }

const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = document.documentElement;

/* ---------- adaptive grid scale-up above 1920px ---------- */
function applyAdaptiveGrid(){
  const FONT_BASE = 16, baseWidth = 1920, coef = 0.6666;
  const w = window.innerWidth;
  const widthReduction = ((baseWidth - w) / baseWidth) * 100;
  const size = FONT_BASE - (FONT_BASE * (widthReduction * coef)) / 100;
  if (size > FONT_BASE) root.style.fontSize = size + 'px';
  else root.style.removeProperty('font-size');
}
applyAdaptiveGrid(); addEventListener('resize', applyAdaptiveGrid);

/* ---------- scroll lock (Lenis attached once loaded) ---------- */
let lenis = null, scrollEnabled = true, locks = 0;
// touch state shared by the pinned sections: never snap while a finger is down or a flick is still coasting
window.__touching = false;
addEventListener('touchstart', () => { window.__touching = true; }, { passive: true, capture: true });
addEventListener('touchend', () => { window.__touching = false; }, { passive: true, capture: true });
addEventListener('touchcancel', () => { window.__touching = false; }, { passive: true, capture: true });
const COARSE = matchMedia('(pointer: coarse)').matches;
window.__snapTo = top => { if (!COARSE && window.__lenis) window.__lenis.scrollTo(top, { duration: .6, easing: x => 1 - Math.pow(1 - x, 3) }); else scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
function stopScroll(){ locks++; scrollEnabled = false; lenis?.stop(); Object.assign(root.style, { position:'relative', overflow:'hidden', height:'100%' }); }
function startScroll(){ locks = Math.max(0, locks - 1); if (locks) return; scrollEnabled = true; lenis?.start(); root.style.removeProperty('position'); root.style.removeProperty('overflow'); root.style.removeProperty('height'); }
function scrollToId(id){
  const el = document.getElementById(id); if (!el) return;
  scrollEnabled = false;
  setTimeout(() => {
    const top = el.getBoundingClientRect().top + window.pageYOffset;
    if (lenis) lenis.scrollTo(top); else window.scrollTo({ top, behavior:'smooth' });
    setTimeout(() => { scrollEnabled = true; }, 100);
  }, 50);
}
window.scrollTo(0, 0);

/* ---------- spring helper (mass 1, semi-implicit Euler) ---------- */
function spring({ tension, friction }, render){
  let x = 0, v = 0, target = 0, raf = 0;
  const step = () => {
    const dt = 1 / 60, a = tension * (target - x) - friction * v;
    v += a * dt; x += v * dt; render(x);
    if (Math.abs(target - x) < 0.001 && Math.abs(v) < 0.001){ x = target; v = 0; render(x); raf = 0; return; }
    raf = requestAnimationFrame(step);
  };
  render(0);
  return { set(t){ target = t; if (!raf) raf = requestAnimationFrame(step); } };
}
// declarative hovers: data-h="s 1 1.04|y 0 -2|o .8 1"  data-hs="tension friction"  data-ht="closest trigger"
function bindHovers(scope = document){
  scope.querySelectorAll('[data-h]').forEach(el => {
    if (el._h) return; el._h = 1;
    const props = el.dataset.h.split('|').map(p => { const [k, a, b] = p.trim().split(/\s+/); return { k, a:+a, b:+b }; });
    const [tension, friction] = (el.dataset.hs || '320 18').split(/\s+/).map(Number);
    const trig = el.dataset.ht ? el.closest(el.dataset.ht) || el : el;
    const render = p => {
      const v = { s:1, x:0, y:0, r:0 };
      let o = null;
      props.forEach(({ k, a, b }) => { const val = a + (b - a) * p; if (k === 'o') o = val; else v[k] = val; });
      el.style.transform = `translate(${v.x}px,${v.y}px) rotate(${v.r}deg) scale(${v.s})`;
      if (o !== null) el.style.opacity = o;
    };
    const s = spring({ tension, friction }, render);
    if (!canHover) return;
    trig.addEventListener('mouseenter', () => s.set(1));
    trig.addEventListener('mouseleave', () => s.set(0));
    trig.addEventListener('focusin', () => s.set(1));
    trig.addEventListener('focusout', () => s.set(0));
  });
}



/* ---------- phones: the hero fits one screen ----------
   The portrait takes whatever height is left between the links and the bar. Too little left (a very short
   screen), and the hero goes back to scrolling, with the portrait at its usual size. */
{
  const hero = $('.hero'), left = $('.hero__left'), bar = $('.hero__bar'), PHONE = matchMedia('(max-width: 767.98px)');
  if (hero && left && bar){
    const MIN = 240;
    let raf = 0;
    const fit = () => {
      raf = 0;
      if (!PHONE.matches){ hero.classList.remove('is-fit'); hero.style.removeProperty('--fig-h'); return; }
      hero.classList.add('is-fit');
      const room = hero.getBoundingClientRect().bottom - bar.offsetHeight - left.getBoundingClientRect().bottom - 14;
      if (room >= MIN) hero.style.setProperty('--fig-h', Math.min(room, 560) + 'px');
      else { hero.classList.remove('is-fit'); hero.style.setProperty('--fig-h', MIN + 'px'); }
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(fit); };
    fit(); addEventListener('resize', later); PHONE.addEventListener?.('change', later);
    document.fonts?.ready.then(later);
    if ('ResizeObserver' in window) new ResizeObserver(later).observe(left);
  }
}

/* ---------- sticky header: gets a soft backing once the page scrolls ---------- */
/* ---------- the running head: point at Work (or press it) and the line turns over onto the rooms ---------- */
{
  const isl = $('#isl'), btn = $('#menuBtn'), WIDE = matchMedia('(min-width: 1200px)');
  if (isl && btn){
    let hoverAt = 0, t;
    const isOpen = () => isl.classList.contains('open');
    const set = on => { clearTimeout(t); isl.classList.toggle('open', on); if (WIDE.matches) btn.setAttribute('aria-expanded', String(on)); mark(on ? isl.querySelector('.isl__room') : null); };
    // on desktop the button opens the doors; on phones and tablets it opens the full-screen menu
    const sync = () => { set(false); btn.setAttribute('aria-controls', WIDE.matches ? 'islIn' : 'navm'); btn.setAttribute('aria-expanded', 'false'); };
    sync(); WIDE.addEventListener?.('change', sync);
    // registered before the phone menu's handler, so on desktop the full-screen menu never sees the click
    btn.addEventListener('click', e => {
      if (!WIDE.matches) return;
      e.stopImmediatePropagation();
      if (isOpen() && performance.now() - hoverAt < 700) return;      // the pointer already opened it on the way to the click
      set(!isOpen());
      if (isOpen() && e.detail === 0) requestAnimationFrame(() => isl.querySelector('.isl__room')?.focus());   // keyboard: step into the rooms
    });
    isl.querySelectorAll('[data-pull]').forEach(p => {
      p.addEventListener('pointerenter', e => {
        if (!WIDE.matches || e.pointerType !== 'mouse' || isOpen()) return;
        clearTimeout(t); t = setTimeout(() => { set(true); hoverAt = performance.now(); }, 70);
      });
      p.addEventListener('pointerleave', () => { if (!isOpen()) clearTimeout(t); });
    });
    isl.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') set(false); });
    isl.addEventListener('click', e => { if (e.target.closest('.isl__room, .isl__links button, .isl__me')){ set(false); document.activeElement?.blur?.(); } });
    isl.addEventListener('focusout', e => { if (!isl.contains(e.relatedTarget)) set(false); });
    document.addEventListener('pointerdown', e => { if (!isl.contains(e.target)) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()){ set(false); btn.focus(); } });

    // the gold rule: under the section in view, and under whatever the pointer is over.
    // (function declarations, so set() can call them first; offsets, so the rooms' roll doesn't skew them)
    function here(){ return ({ works: btn, home: isl.querySelector('.isl__links [data-go="home"]'), about: isl.querySelector('.isl__links [data-go="about"]') })[isl.dataset.at] || btn; }
    function mark(el){
      el = el || here();
      if (!WIDE.matches || !el || !el.offsetWidth) return;
      let x = 0;
      for (let n = el; n && n !== isl; n = n.offsetParent) x += n.offsetLeft;
      const inset = 14;
      isl.style.setProperty('--ux', (x + inset) + 'px'); isl.style.setProperty('--uw', Math.max(8, el.offsetWidth - inset * 2) + 'px');
      isl.classList.add('dz');
    }
    isl.addEventListener('pointerover', e => { const el = e.target.closest('.isl__links button:not(.isl__cta), .isl__room'); if (el) mark(el); });
    isl.addEventListener('pointerleave', () => mark(isOpen() ? isl.querySelector('.isl__room') : null));
    isl.addEventListener('focusin', e => { const el = e.target.closest('.isl__links button:not(.isl__cta), .isl__room'); if (el) mark(el); });
    document.fonts?.ready.then(() => mark());

    // the section in view (Home, Work or My story)
    const secs = ['home', 'works', 'about'].map(id => document.getElementById(id)).filter(Boolean);
    let raf = 0;
    const spy = () => {
      raf = 0;
      const line = innerHeight * .45;
      let at = secs[0]?.id || '';
      for (const s of secs) if (s.getBoundingClientRect().top <= line) at = s.id;
      if (isl.dataset.at !== at){ isl.dataset.at = at; if (!isOpen() && !isl.matches(':hover')) mark(); }
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(spy); }, { passive: true });
    addEventListener('resize', () => { spy(); mark(); }); spy();
  }
}

// the header hides while you scroll down and slides back in as soon as you pull up a little.
// It always shows near the top, while the page can't scroll (menu, modal, intro) and while it holds the keyboard focus.
{
  const hdr = $('.hdr');
  let lastY = Math.max(0, scrollY), run = 0;
  const show = () => { run = 0; hdr.classList.remove('hid'); };
  const upd = () => {
    const y = Math.max(0, scrollY), dy = y - lastY; lastY = y;
    hdr.classList.toggle('stuck', y > 24);
    if (!scrollEnabled || !dy) return;
    if (y < 120 || hdr.contains(document.activeElement)) return show();
    run = Math.sign(dy) === Math.sign(run) ? run + dy : dy;          // distance travelled in the current direction
    if (run > 12) hdr.classList.add('hid');
    else if (run < -6) hdr.classList.remove('hid');
  };
  addEventListener('scroll', upd, { passive: true });
  hdr.addEventListener('focusin', show);
  upd();
}
/* ---------- nav rail: a lens slides to what you point at and takes that door's colour; at rest it marks the section in view ---------- */
{
  const rail = $('#rail');
  if (rail){
    const lens = rail.querySelector('.rail__lens');
    const its = [...rail.querySelectorAll(':scope > li > .rail__it')];
    const spies = its.filter(b => b.dataset.spy).map(b => [b, document.getElementById(b.dataset.spy)]).filter(([, s]) => s);
    // the lens carries a light-coloured copy of the rail (rendered with the page), so text under it is always readable
    const ghosts = lens.querySelectorAll('.rail__it');
    const twin = new Map(its.map((b, i) => [b, ghosts[i]]));

    // position and width follow a spring, so changing your mind mid-way keeps the motion's momentum instead of restarting a curve
    const RM = matchMedia('(prefers-reduced-motion: reduce)');
    const sp = { x: 0, w: 0, vx: 0, vw: 0, tx: 0, tw: 0 };
    let raf = 0, last = 0;
    const paint = () => {
      const stretch = Math.min(16, Math.abs(sp.vx) * .012);   // a fast move stretches the lens a touch, like a drop of liquid
      lens.style.setProperty('--x', sp.x - stretch / 2 + 'px');
      lens.style.setProperty('--w', sp.w + stretch + 'px');
    };
    const step = t => {
      const dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
      const K = 290, C = 31.5;                                  // just under critical damping: a ~0.3s glide with the faintest overshoot
      sp.vx += (-K * (sp.x - sp.tx) - C * sp.vx) * dt; sp.x += sp.vx * dt;
      sp.vw += (-K * (sp.w - sp.tw) - C * sp.vw) * dt; sp.w += sp.vw * dt;
      if (Math.abs(sp.x - sp.tx) < .25 && Math.abs(sp.w - sp.tw) < .25 && Math.abs(sp.vx) < 4 && Math.abs(sp.vw) < 4){
        sp.x = sp.tx; sp.w = sp.tw; sp.vx = sp.vw = 0; paint(); raf = 0; return;
      }
      paint(); raf = requestAnimationFrame(step);
    };
    const move = (x, w, snap) => {
      sp.tx = x; sp.tw = w;
      if (snap || RM.matches){ cancelAnimationFrame(raf); raf = 0; sp.x = x; sp.w = w; sp.vx = sp.vw = 0; paint(); return; }
      if (!raf){ last = performance.now(); raf = requestAnimationFrame(step); }
    };

    let active = its[0], lit = null;
    // calm: resting on the section in view gets a soft tint; pointing at something gets the full colour
    const to = (b, snap, calm) => {
      rail.classList.toggle('calm', !!calm);
      lit = b;
      if (!b){ rail.classList.remove('has'); return; }
      const li = b.parentElement;
      // coming from nothing: appear in place instead of sliding in from wherever it was last
      move(li.offsetLeft, li.offsetWidth, snap || !rail.classList.contains('has'));
      lens.style.setProperty('--lc', b.style.getPropertyValue(document.documentElement.dataset.mode === 'dark' ? '--cd' : '--c') || 'var(--btn-bg)');
      rail.classList.add('has');
    };
    const busy = () => rail.matches(':hover') || rail.contains(document.activeElement);
    const rest = () => to(active, false, true);
    // the copy under the lens mirrors the hover, so the little door opens where you can see it
    const hov = (b, on) => twin.get(b)?.classList.toggle('hov', on);
    its.forEach(b => {
      b.addEventListener('pointerenter', () => { to(b); hov(b, true); });
      b.addEventListener('pointerleave', () => hov(b, false));
      b.addEventListener('focus', () => { to(b); hov(b, true); });
      b.addEventListener('blur', () => hov(b, false));
    });
    rail.querySelector(':scope > li > .rail__cta')?.addEventListener('pointerenter', rest);
    rail.addEventListener('pointerleave', rest);
    rail.addEventListener('focusout', e => { if (!rail.contains(e.relatedTarget)) rest(); });
    let q = 0;
    const spy = () => {
      q = 0;
      const y = innerHeight * .4;
      let cur = null;
      spies.forEach(([b, s]) => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) cur = b; });
      if (cur === active) return;
      active?.removeAttribute('aria-current');
      active = cur;
      cur?.setAttribute('aria-current', 'location');
      if (!busy()) rest();
    };
    addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(spy); }, { passive: true });
    // the rail runs exactly as wide as the hero's flip calendar below it, from the same left edge to the calendar's right
    // edge; the light copy inside the lens is given the same width so it keeps lining up with the real labels
    const fitWidth = () => {
      const cb = document.querySelector('#cal .cal__body');
      if (cb && rail.offsetWidth){
        rail.style.setProperty('--rail-min', '0px');
        const w = cb.getBoundingClientRect().right - rail.getBoundingClientRect().left;
        rail.style.setProperty('--rail-min', Math.round(w) + 'px');
      }
      rail.style.setProperty('--rail-iw', rail.clientWidth + 'px');
      if (lit) to(lit, true, rail.classList.contains('calm'));
    };
    document.addEventListener('cal:fit', fitWidth);
    addEventListener('resize', fitWidth);
    document.fonts?.ready.then(() => { fitWidth(); if (!lit) rest(); });
    fitWidth();
    spy(); rest();
  }
}
/* ---------- hero social links: the fill grows from where the pointer came in and shrinks toward where it left ---------- */
document.querySelectorAll('.soc').forEach(a => {
  const at = e => { const r = a.getBoundingClientRect(); a.style.setProperty('--mx', e.clientX - r.left + 'px'); a.style.setProperty('--my', e.clientY - r.top + 'px'); };
  a.addEventListener('pointerenter', at);
  a.addEventListener('pointerleave', at);
});
/* ---------- live clock ---------- */
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
function tickClock(){
  const d = new Date(), h = d.getHours();
  const time = `${h % 12 || 12}:${String(d.getMinutes()).padStart(2,'0')}${h < 12 ? 'am' : 'pm'}`;
  const date = `${d.getDate()} ${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
  document.querySelectorAll('[data-time]').forEach(e => e.textContent = time);
  document.querySelectorAll('[data-date]').forEach(e => e.textContent = date);
  document.querySelectorAll('[data-dshort]').forEach(e => e.textContent = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`);
  document.querySelectorAll('[data-navtime]').forEach(e => e.textContent = time);
  // minutes since midnight keep both hands turning forward all day, so the transition never spins backwards
  const mins = h * 60 + d.getMinutes();
  document.querySelectorAll('.clock__face').forEach(e => { e.style.setProperty('--hr', mins * .5 + 'deg'); e.style.setProperty('--mr', mins * 6 + 'deg'); });
}
tickClock(); setInterval(tickClock, 1000);

/* ---------- overlays ---------- */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function openLayer(el, onKey){
  el.hidden = false; stopScroll();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('open')));
  el._key = e => {
    if (e.key === 'Escape'){ onKey(); return; }
    // keep Tab inside the open layer: without this the keyboard walks onto the page behind it
    if (e.key !== 'Tab') return;
    const f = [...el.querySelectorAll(FOCUSABLE)].filter(n => n.offsetWidth || n.offsetHeight || n.getClientRects().length);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!el.contains(document.activeElement)){ e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  };
  addEventListener('keydown', el._key);
}
function closeLayer(el, after){
  if (el.hidden) return;
  el.classList.remove('open'); el.classList.add('closing');
  removeEventListener('keydown', el._key);
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); startScroll(); after?.(); }, 460);
}
// nav menu
const NAV = [['Home','home'], ...cfg.titles.map((t, i) => [t, i]), ['My story','about'], ['Contact',null]];
const navm = $('#navm');
const openNav = () => { openLayer(navm, closeNav); setTimeout(() => $('#navClose').focus(), 60); };
const closeNav = (after) => closeLayer(navm, typeof after === 'function' ? after : () => $('#menuBtn').focus());
$('#menuBtn').addEventListener('click', openNav);
$('#navClose').addEventListener('click', closeNav);
navm.addEventListener('click', e => {
  const b = e.target.closest('.navm__item'); if (!b) return;
  const id = NAV[+b.dataset.i][1];
  closeNav(() => typeof id === 'number' ? window.openDoor?.(id) : id ? scrollToId(id) : openModal());
});
$('#navStart').addEventListener('click', () => closeNav(() => openModal()));
// request modal
const CONTACT_EMAIL = cfg.email.join('@');   // where project requests go (assembled here so address-harvesting bots don't find it in the page)
document.querySelectorAll('[data-mail]').forEach(a => { a.href = 'mailto:' + CONTACT_EMAIL; a.textContent = CONTACT_EMAIL; });
const modal = $('#modal'), form = $('#reqForm');
let lastFocus = null;
function openModal(){ lastFocus = document.activeElement; openLayer(modal, closeModal); setTimeout(() => qzFocus(), 120); }
let lastInput = 'mouse';
addEventListener('pointerdown', () => { lastInput = 'mouse'; }, true);
addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ' || e.key.startsWith('Arrow')) lastInput = 'key'; }, true);
function closeModal(){
  closeLayer(modal, () => {
    // give focus back only to keyboard users, so a mouse click doesn't leave the nav item looking hovered
    if (lastInput === 'key') lastFocus?.focus?.({ preventScroll:true }); else document.activeElement?.blur?.();
    setTimeout(() => { form.reset(); setCur(CUR0); qzGo(1); $('#mForm').hidden = false; $('#mSuccess').hidden = true; $('#mStop').hidden = true; }, 300);
  });
}
modal.addEventListener('click', closeModal);
$('#mPanel').addEventListener('click', e => e.stopPropagation());
$('#mClose').addEventListener('click', closeModal);
$('#mDone').addEventListener('click', closeModal);
// the form sends for real only on the live website (Netlify receives it); anywhere else it opens an email
const FORM_LIVE = false;   // no form backend: the answers open in the visitor's email app
const SEND_LABEL = FORM_LIVE ? 'Send enquiry' : 'Write the email';

// ── the questionnaire: one question at a time; only paid projects at or above the minimum get through ──
const STEPS = 5;
const BUDGETS = cfg.budgets;
const CUR0 = (() => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  return /Dhaka|Dacca/.test(z) ? 'BDT' : /^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)/.test(z) ? 'GBP' : 'USD'; } catch (e) { return 'USD'; } })();
let step = 1;
const qzSteps = [...form.querySelectorAll('.qz')];
const qzFocus = () => { const s = qzSteps[step - 1]; (s.querySelector('.qc input:checked') || s.querySelector('.qc input') || s.querySelector('input'))?.focus({ preventScroll: true }); };
function setCur(c){
  const b = BUDGETS[c] || BUDGETS.USD;
  form.querySelector(`input[name=currency][value=${c}]`).checked = true;
  form.querySelectorAll('[data-b]').forEach(s => { s.textContent = b[+s.dataset.b + 1]; });
  $('#qzMin').textContent = b[0];
}
function qzGo(n, focus){
  step = n; $('#qzErr').textContent = '';
  qzSteps.forEach((s, i) => { s.hidden = i !== n - 1; });
  $('#qzStep').textContent = `${n} of ${STEPS}`;
  $('#qzBar').style.width = (n / STEPS * 100) + '%';
  $('#mBack').hidden = n === 1;
  $('#mSendLbl').textContent = n === STEPS ? SEND_LABEL : 'Next';
  if (focus) qzFocus();
}
function qzStop(title, text, backTo){
  $('#mStopT').textContent = title; $('#mStopP').textContent = text;
  $('#mStopBack').onclick = () => { $('#mStop').hidden = true; $('#mForm').hidden = false; qzGo(backTo, true); };
  $('#mForm').hidden = true; $('#mStop').hidden = false; $('#mStopT').focus();
}
// returns true if this step's answer lets them carry on
function qzCheck(){
  const d = new FormData(form);
  if (step === 1){
    if (!d.get('service')) return $('#qzErr').textContent = 'Pick the option closest to what you need.', false;
    if (d.get('service') === 'question'){ qzStop('This form is for hiring me',
      'I keep it for paid client projects, so I can’t answer questions about how this site was made or general advice here. Thanks for stopping by, and for the interest in the work.', 1); return false; }
  }
  if (step === 2){
    if (!d.get('budget')) return $('#qzErr').textContent = 'Choose a budget range.', false;
    if (d.get('budget') === 'under'){ qzStop('My projects start at ' + BUDGETS[d.get('currency')][0],
      'That’s the smallest budget I can do good work for. If your budget changes, I’d be glad to hear from you then.', 2); return false; }
  }
  if (step === 3 && !d.get('timeline')) return $('#qzErr').textContent = 'Choose when you’d like to start.', false;
  if (step === 4 && !d.get('client_type')) return $('#qzErr').textContent = 'Choose who the project is for.', false;
  if (step === 5){
    for (const el of qzSteps[4].querySelectorAll('input,textarea')){
      if (!el.checkValidity()){
        $('#qzErr').textContent = el.id === 'f-project' ? 'Tell me a little more about the project (at least a sentence or two).'
          : el.id === 'f-phone' ? 'Add a phone number with its country code.' : el.id === 'f-email' ? 'Check your email address.' : 'Fill in your name.';
        el.focus(); return false;
      }
    }
  }
  return true;
}
setCur(CUR0); qzGo(1);
form.querySelectorAll('input[name=currency]').forEach(r => r.addEventListener('change', () => setCur(r.value)));
// a choice moves straight on to the next question
form.addEventListener('change', e => {
  const n = e.target.name;
  if (!['service', 'budget', 'timeline', 'client_type'].includes(n)) return;
  if (lastInput !== 'mouse') return;   // arrow keys move between choices; keyboard users go on with Enter
  setTimeout(() => { if (qzCheck()) qzGo(step + 1, true); }, 180);
});
form.addEventListener('input', () => { $('#qzErr').textContent = ''; });
$('#mBack').addEventListener('click', () => qzGo(Math.max(1, step - 1), true));
$('#mStopClose').addEventListener('click', closeModal);

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!qzCheck()) return;
  if (step < STEPS){ qzGo(step + 1, true); return; }
  const g = k => (new FormData(form).get(k) || '').toString().trim();
  const cur = g('currency'), tier = +g('budget'), budget = BUDGETS[cur][tier + 1];
  // a quick read on the lead for my inbox: strong budget, a real business and a near start come first
  const fit = (tier >= 2 ? 2 : 1) + (g('client_type') === 'Personal project' ? 0 : 1) + (g('timeline') === 'Just exploring' ? 0 : 1);
  const grade = fit >= 4 ? 'A' : fit === 3 ? 'B' : 'C';
  $('#f-fit').value = grade; $('#f-budget-label').value = budget;
  $('#f-subject').value = `[${grade}] ${g('service')} · ${budget} · ${g('name')}`;
  const d = new FormData(form), name = g('name'), mail = g('email'), phone = g('phone'), proj = g('project');
  const subject = $('#f-subject').value;
  const body = `Hi ${cfg.first},\n\n${proj}\n\nService: ${g('service')}\nBudget: ${budget}\nStart: ${g('timeline')}\nFor: ${g('client_type')}${g('website') ? '\nCompany: ' + g('website') : ''}\n\n— ${name}\n${mail}\n${phone}`;
  const viaMail = () => {
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('#mOkT').textContent = 'Almost there';
    $('#mOkP').textContent = "Your email app has opened with your message ready to go. Press send there and I'll reply within one business day.";
    $('.msuccess__alt').hidden = false;
    $('#mForm').hidden = true; $('#mSuccess').hidden = false; $('#mDone').focus();
  };
  if (!FORM_LIVE){ viaMail(); return; }
  // on the real site the message goes straight to my inbox through Netlify Forms; if that fails for any reason, fall back to email
  const btn = $('#mSend'); btn.disabled = true; $('#mSendLbl').textContent = 'Sending…';
  fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(d).toString() })
    .then(r => {
      if (!r.ok) throw new Error(r.status);
      $('#mOkT').textContent = 'Message sent';
      $('#mOkP').textContent = `Thanks, ${name}. I'll reply to ${mail} within one business day.`;
      $('.msuccess__alt').hidden = true;
      $('#mForm').hidden = true; $('#mSuccess').hidden = false; $('#mDone').focus();
    })
    .catch(viaMail)
    .finally(() => { btn.disabled = false; $('#mSendLbl').textContent = SEND_LABEL; });
});
// routing for in-page buttons
document.addEventListener('click', e => {
  const ln = e.target.closest('a[data-door],a[data-go]');
  if (ln){ if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); }   // a real link for crawlers and new tabs; a plain click stays in the page
  const c = e.target.closest('[data-contact]'); if (c){ openModal(); return; }
  const dr = e.target.closest('[data-door]'); if (dr){ window.openDoor?.(+dr.dataset.door); return; }
  const g = e.target.closest('[data-go]'); if (g) scrollToId(g.dataset.go);
});

bindHovers();

/* ---------- Flip calendar: skills on an endless desk-calendar flip ---------- */
(function flipCalendar(){
  const SKILLS = cfg.roles;
  const HOLD = 1700, FLIP = 1250;
  const cal = $('#cal'); if (!cal) return;
  const body = $('.cal__body', cal), leaf = $('.cal__leaf', cal);
  const under = $('[data-under]', cal), face = $('.cal__face', cal);
  const measure = $('.cal__measure', cal), rings = $('.cal__rings', cal);
  const n = SKILLS.length;
  let i = 0, timer = 0, flipping = false, started = false;

  const paint = (page, k) => {
    $('.cal__word', page).textContent = SKILLS[k];
    $('.cal__no', page).textContent = `${String(k + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  };
  paint(face, 0); paint(under, 1);

  // size the page to the longest skill, shrink the whole calendar if the column is too narrow
  function fit(){
    cal.style.fontSize = '';
    const fs = parseFloat(getComputedStyle(cal).fontSize);
    let max = 0;
    for (const w of SKILLS){ measure.textContent = w; max = Math.max(max, measure.getBoundingClientRect().width); }
    const wEm = max / fs + 0.8 + 0.06;               // word + side padding
    body.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
    cal.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
    const avail = cal.closest('.h1').getBoundingClientRect().width - fs * 0.25;
    const need = wEm * fs;
    if (need > avail) cal.style.fontSize = (fs * avail / need).toFixed(2) + 'px';
    // the LinkedIn / GitHub buttons below sit centred under the calendar, so their row takes its width
    $('.hero .ctas')?.style.setProperty('--cal-px', body.offsetWidth + 'px');
    // spiral rings + punched holes, spaced roughly every 0.62em
    const count = Math.max(5, Math.round((wEm - 0.64) / 0.7) + 1);
    rings.innerHTML = '<i></i>'.repeat(count);
    cal.querySelectorAll('.cal__holes').forEach(h => h.innerHTML = '<i></i>'.repeat(count));
    // the nav rail matches the calendar's width: tell it once the page has finished growing to its new size
    clearTimeout(fit._d); fit._d = setTimeout(() => document.dispatchEvent(new Event('cal:fit')), 560);
  }
  fit();
  document.fonts?.ready.then(fit);
  addEventListener('resize', () => { clearTimeout(fit._t); fit._t = setTimeout(fit, 120); });

  function flip(){
    if (document.hidden){ timer = setTimeout(flip, 600); return; }
    flipping = true;
    const next = (i + 1) % n;
    if (reduced){
      i = next; paint(face, i); paint(under, (i + 1) % n);
      flipping = false; timer = setTimeout(flip, HOLD + 700); return;
    }
    const timing = { duration: FLIP, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'forwards' };
    face.animate([{ opacity: 1 }, { opacity: 1, offset: .285 }, { opacity: 0, offset: .295 }, { opacity: 0 }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
    // once the page is over the top it slips away behind the calendar instead of hanging over the text
    // the back of the page catches the light as it comes over the top, then falls into shadow as it drops behind the stack
    $('.cal__rear', leaf).animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.02)', offset: .29 }, { filter: 'brightness(.96)', offset: .45 }, { filter: 'brightness(.9)' }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
    const a = leaf.animate([
      { transform: 'translateZ(.004em) rotateX(0deg)' },
      { transform: 'translateZ(.004em) rotateX(352deg)' }
    ], timing);
    $('.cal__shade', face).animate([{ opacity: 0 }, { opacity: .45, offset: .2 }, { opacity: 0, offset: .275 }, { opacity: 0 }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
    $('.cal__shade', under).animate([{ opacity: .7 }, { opacity: 0 }], { duration: FLIP * .9, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    a.onfinish = () => {
      i = next;
      paint(face, i);                       // the leaf now shows what was underneath…
      leaf.getAnimations({ subtree: true }).forEach(x => x.cancel());
      cal.querySelectorAll('.cal__shade').forEach(sh => sh.getAnimations().forEach(x => x.cancel()));
      paint(under, (i + 1) % n);            // …and the next skill waits below
      flipping = false;
      timer = setTimeout(flip, HOLD);
    };
  }
  const start = () => { if (started) return; started = true; timer = setTimeout(flip, 1300); };
  if (document.body.classList.contains('ready')) start(); else addEventListener('intro:ready', start, { once: true });
})();

/* ---------- Mode (light / dark) ---------- */
const MODE_KEY = 'ashek-mode';
const themeMeta = document.querySelector('meta[name="theme-color"]');
let modeAnimT = 0;
function getMode(){ return root.dataset.mode === 'dark' ? 'dark' : 'light'; }
function setMode(m, animate = true){
  if (animate && !reduced && document.startViewTransition){
    document.startViewTransition(() => setMode(m, false));
    return;
  }
  if (m === 'dark') root.dataset.mode = 'dark'; else delete root.dataset.mode;
  themeMeta?.setAttribute('content', m === 'dark' ? '#1A1818' : '#EEEAE6');
  $('#cordHit')?.setAttribute('aria-checked', String(m === 'dark'));
  try { localStorage.setItem(MODE_KEY, m); } catch (e) {}
}
setMode(getMode(), false);
const toggleMode = () => setMode(getMode() === 'dark' ? 'light' : 'dark');

/* ---------- Pull cord: verlet rope you can grab, swing and pull ----------
   The rope hangs from above the top edge. Pulling it past the switch's spring travel
   clicks the switch (toggles the mode) the way a ceiling pull-cord does; letting go
   lets the spring snap the cord back up and the rope settles under gravity. */
(function pullCord(){
  const wrap = $('#cord'), cv = $('.cord__cv', wrap), hit = $('#cordHit');
  const ctx = cv.getContext('2d');
  const N = 26;                         // segments
  const G = 4600;                       // gravity, px/s² (tuned so a ~30 cm cord swings at a lifelike ~1.2 s period)
  const STEP = 1 / 120;                 // fixed physics step
  const ITER = 16;                      // constraint passes
  let dpr = 1, W = 300, H = 500;
  let L = 220, EXT_MAX = 46, HIDDEN = 70, seg = 10, ax = 200, thick = 3.2, knobS = 1;
  let pts = [];                         // {x,y,px,py,w}
  let ext = 0, extV = 0, armed = true;
  let grab = -1, grabOff = { x:0, y:0 }, target = null, ptr = null, ptrPrev = null;
  let downAt = 0, downPos = null, moved = 0;
  let acc = 0, lastT = 0, t = 0;
  let dropped = false, live = false;

  function layout(){
    const rem = parseFloat(getComputedStyle(root).fontSize) || 16;
    const vw = innerWidth, vh = innerHeight;
    let offset;                          // anchor distance from the viewport's right edge
    if (vw >= 1024){ offset = 4.25 * rem; L = Math.min(270, Math.max(190, vh * .3)); EXT_MAX = 72; thick = 3.7; knobS = 1.3; }
    else if (vw >= 640){ offset = 5.9 * rem; L = Math.min(220, Math.max(160, vh * .2)); EXT_MAX = 62; thick = 3.4; knobS = 1.2; }
    else { offset = 5.7 * rem; L = 70; EXT_MAX = 54; thick = 3.1; knobS = 1.1; }
    HIDDEN = EXT_MAX + 18;
    W = Math.min(vw, 340);
    H = Math.round(L + EXT_MAX + 170);
    wrap.style.height = H + 'px';
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    // small screens: hang just left of the local-time badge
    const ck = document.querySelector('.hdr .hdr__in');
    if (ck && ck.offsetWidth){
      // desktop: hang right beside the header bar; small screens: near the right edge (over the local time is fine)
      offset = vw >= 1200 ? Math.max(1.2 * rem, vw - ck.getBoundingClientRect().right - 1.4 * rem) : 2.4 * rem;
    }
    const newAx = W - offset;
    const total = L + HIDDEN;
    seg = total / N;
    if (!pts.length){
      for (let i = 0; i <= N; i++){
        const x = newAx, y = -HIDDEN + i * seg;
        pts.push({ x, y, px: x, py: y, w: i === 0 ? 0 : i === N ? .28 : 1 });
      }
    } else {
      const dx = newAx - ax;
      for (const p of pts){ p.x += dx; p.px += dx; }
    }
    ax = newAx;
  }

  /* ----- physics ----- */
  function step(dt){
    if (!dropped) return;
    t += dt;
    // switch spring (anchor travel) — free when nobody is pulling
    if (grab < 0){
      const K = 760, C = 21;
      extV += (-K * ext - C * extV) * dt;
      ext += extV * dt;
    }
    if (ext > EXT_MAX * .8 && armed && live){ armed = false; toggleMode(); try { navigator.vibrate?.(12); } catch (e) {} }
    if (ext < EXT_MAX * .22) armed = true;

    const a = pts[0];
    a.x = a.px = ax; a.y = a.py = -HIDDEN + ext;

    const wind = reduced ? 0 : (Math.sin(t * .63) * 16 + Math.sin(t * 1.71 + 1.3) * 7);
    const damp = grab >= 0 ? .992 : .9875;
    for (let i = 1; i <= N; i++){
      if (i === grab) continue;
      const p = pts[i];
      const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp;
      p.px = p.x; p.py = p.y;
      p.x += vx + wind * dt * dt * (i / N);
      p.y += vy + G * dt * dt;
    }
    if (grab >= 0 && target){
      const g = pts[grab];
      g.px = g.x; g.py = g.y;
      g.x = target.x; g.y = target.y;
    }
    for (let k = 0; k < ITER; k++){
      for (let i = 0; i < N; i++){
        const p1 = pts[i], p2 = pts[i + 1];
        const w1 = (i === grab) ? 0 : p1.w, w2 = (i + 1 === grab) ? 0 : p2.w;
        const sw = w1 + w2; if (!sw) continue;
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const d = Math.hypot(dx, dy) || 1e-6;
        const diff = (d - seg) / d / sw;
        p1.x += dx * diff * w1; p1.y += dy * diff * w1;
        p2.x -= dx * diff * w2; p2.y -= dy * diff * w2;
      }
    }
    // keep the knob inside the drawing area
    for (let i = 1; i <= N; i++){
      const p = pts[i];
      if (p.x < 14){ p.x = 14; } else if (p.x > W - 14){ p.x = W - 14; }
      if (p.y > H - 46){ p.y = H - 46; }
    }
  }

  // while dragging: the pointer sets the grabbed point; the switch spring gives way
  function updateDrag(){
    if (grab < 0 || !ptr) return;
    let tx = ptr.x - grabOff.x, ty = ptr.y - grabOff.y;
    const bx = ax, by = -HIDDEN;
    const reach = grab * seg;                         // rope length from switch to grabbed point
    let dx = tx - bx, dy = ty - by, d = Math.hypot(dx, dy) || 1e-6;
    let need = d - reach;
    if (need > EXT_MAX){                              // past the end stop: heavy rubbery resistance
      const over = need - EXT_MAX;
      const allowed = reach + EXT_MAX + over * .14 / (1 + over / 160);
      tx = bx + dx / d * allowed; ty = by + dy / d * allowed;
      need = EXT_MAX;
    }
    const targetExt = Math.max(0, need);
    const prevExt = ext;
    ext += (targetExt - ext) * .55;
    extV = (ext - prevExt) * 60;
    target = { x: Math.max(14, Math.min(W - 14, tx)), y: Math.min(H - 46, ty) };
  }

  /* ----- input ----- */
  const local = e => { const r = wrap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function startDrag(e_, i_){ wake(); return startDrag_(e_, i_); }
  function startDrag_(e, idx){
    grab = idx;
    const p = local(e), g = pts[idx];
    grabOff = { x: p.x - g.x, y: p.y - g.y };
    ptr = ptrPrev = p; target = { x: g.x, y: g.y };
    downAt = performance.now(); downPos = p; moved = 0;
    wrap.classList.add('dragging');
    addEventListener('pointermove', onMove, { passive: false });
    addEventListener('pointerup', endDrag);
    addEventListener('pointercancel', endDrag);
  }
  function onMove(e){
    if (grab < 0) return;
    e.preventDefault();
    ptrPrev = ptr; ptr = local(e);
    moved = Math.max(moved, Math.hypot(ptr.x - downPos.x, ptr.y - downPos.y));
  }
  function endDrag(){
    if (grab < 0) return;
    const g = pts[grab];
    // fling: carry the hand's last velocity into the rope
    if (ptr && ptrPrev){
      const vx = (ptr.x - ptrPrev.x), vy = (ptr.y - ptrPrev.y);
      g.px = g.x - vx * .5; g.py = g.y - vy * .5;
    }
    const tap = moved < 6 && performance.now() - downAt < 300;
    grab = -1; target = null; ptr = ptrPrev = null;
    wrap.classList.remove('dragging');
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerup', endDrag);
    removeEventListener('pointercancel', endDrag);
    if (tap) tug();
  }
  // a quick tug (tap, click or keyboard) yanks the cord just past the click point
  function tug(){ wake(); extV = EXT_MAX * 44; pts[N].px = pts[N].x + 1.5; }

  hit.addEventListener('pointerdown', e => {
    if (!dropped) return;
    e.preventDefault();
    try { hit.setPointerCapture(e.pointerId); } catch (_) {}
    startDrag(e, N);
  });
  hit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); tug(); } });
  hit.addEventListener('click', e => e.preventDefault());

  // desktop: the rope itself can be grabbed anywhere along its length
  document.addEventListener('pointerdown', e => {
    if (!dropped || e.pointerType !== 'mouse' || e.button !== 0 || grab >= 0 || e.target === hit) return;
    const p = local(e);
    if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) return;
    let best = -1, bd = 11;
    for (let i = 2; i <= N; i++){
      if (pts[i].y < 0) continue;
      const d = Math.hypot(pts[i].x - p.x, pts[i].y - p.y);
      if (d < bd){ bd = d; best = i; }
    }
    if (best > 0){ e.preventDefault(); startDrag(e, best); }
  });
  // brushing past the rope with the mouse nudges it
  addEventListener('pointermove', e => {
    if (grab >= 0 || e.pointerType !== 'mouse') return;
    const p = local(e);
    if (p.x < -20 || p.y < -20 || p.x > W + 20 || p.y > H + 20){ brush.last = null; return; }
    if (brush.last){
      wake();
      const vx = p.x - brush.last.x, vy = p.y - brush.last.y;
      for (let i = 2; i <= N; i++){
        const q = pts[i], d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d < 16){ const f = (1 - d / 16) * .35; q.x += vx * f; q.y += vy * f * .5; }
      }
    }
    brush.last = p;
  }, { passive: true });
  const brush = { last: null };

  /* ----- drawing ----- */
  function pathThrough(c, ps){
    c.beginPath();
    c.moveTo(ps[0].x, ps[0].y);
    for (let i = 1; i < ps.length - 1; i++){
      const mx = (ps[i].x + ps[i + 1].x) / 2, my = (ps[i].y + ps[i + 1].y) / 2;
      c.quadraticCurveTo(ps[i].x, ps[i].y, mx, my);
    }
    const l = ps[ps.length - 1]; c.lineTo(l.x, l.y);
  }
  // sample the smoothed rope densely for the braid texture
  function samples(ps, spacing){
    const out = [];
    let carry = 0;
    for (let i = 0; i < ps.length - 1; i++){
      const a = ps[i], b = ps[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1e-6;
      let s = carry;
      while (s < len){ out.push({ x: a.x + dx * s / len, y: a.y + dy * s / len, tx: dx / len, ty: dy / len }); s += spacing; }
      carry = s - len;
    }
    return out;
  }
  function knobPath(c){
    c.beginPath();
    c.moveTo(-3.1, 6.2);
    c.bezierCurveTo(-3.6, 10.5, -9.6, 13.5, -9.6, 22.5);
    c.bezierCurveTo(-9.6, 30.5, -5.4, 35, 0, 35);
    c.bezierCurveTo(5.4, 35, 9.6, 30.5, 9.6, 22.5);
    c.bezierCurveTo(9.6, 13.5, 3.6, 10.5, 3.1, 6.2);
    c.closePath();
  }
  function drawKnob(c, x, y, ang, shadowOnly){
    c.save();
    c.translate(x, y); c.rotate(ang - Math.PI / 2); c.scale(knobS, knobS);
    if (shadowOnly){
      knobPath(c); c.fill();
      c.fillRect(-3.4, -.5, 6.8, 7.5);
      c.restore(); return;
    }
    // brass ferrule where the cord is crimped
    const fg = c.createLinearGradient(-3.6, 0, 3.6, 0);
    fg.addColorStop(0, '#5b4a2c'); fg.addColorStop(.3, '#e8d59e'); fg.addColorStop(.55, '#b0924f'); fg.addColorStop(1, '#4a3a1f');
    c.fillStyle = fg;
    c.beginPath(); c.roundRect ? c.roundRect(-3.5, -.6, 7, 7.6, 1.2) : c.rect(-3.5, -.6, 7, 7.6); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-3.5, 2.6, 7, .7); c.fillRect(-3.5, 4.4, 7, .6);
    // turned walnut body
    knobPath(c);
    const bg = c.createLinearGradient(-9.6, 0, 9.6, 0);
    bg.addColorStop(0, '#24150c'); bg.addColorStop(.22, '#6b3f22'); bg.addColorStop(.4, '#a8693d');
    bg.addColorStop(.58, '#7c4828'); bg.addColorStop(.85, '#3b2213'); bg.addColorStop(1, '#1d110a');
    c.fillStyle = bg; c.fill();
    c.save(); knobPath(c); c.clip();
    // grain
    c.strokeStyle = 'rgba(30,14,6,.28)'; c.lineWidth = .55;
    for (let k = -3; k <= 3; k++){
      c.beginPath(); c.moveTo(k * 2.4 - .6, 8); c.bezierCurveTo(k * 2.9 + 1, 16, k * 2.2 - 1, 26, k * 1.6, 35); c.stroke();
    }
    // soft top-left key light + bottom occlusion
    const hl = c.createRadialGradient(-3.6, 17, .5, -3.6, 17, 9);
    hl.addColorStop(0, 'rgba(255,226,190,.42)'); hl.addColorStop(1, 'rgba(255,226,190,0)');
    c.fillStyle = hl; c.fillRect(-10, 6, 20, 30);
    const bo = c.createLinearGradient(0, 24, 0, 35.5);
    bo.addColorStop(0, 'rgba(0,0,0,0)'); bo.addColorStop(1, 'rgba(0,0,0,.35)');
    c.fillStyle = bo; c.fillRect(-10, 6, 20, 30);
    c.restore();
    // crisp specular streak
    c.fillStyle = 'rgba(255,240,220,.38)';
    c.beginPath(); c.ellipse(-4.4, 20.5, 1.1, 5.2, -.08, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function draw(){
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    const ps = pts;
    const last = ps[N], prev = ps[N - 1];
    const ang = Math.atan2(last.y - prev.y, last.x - prev.x);

    // cast shadow on the wall behind
    const sa = parseFloat(getComputedStyle(root).getPropertyValue('--cord-shadow')) || .2;
    c.save();
    c.translate(7, 11);
    if ('filter' in c) c.filter = 'blur(3px)';
    c.strokeStyle = `rgba(0,0,0,${sa * .8})`; c.lineWidth = thick + 1; c.lineCap = 'round';
    pathThrough(c, ps); c.stroke();
    c.fillStyle = `rgba(0,0,0,${sa})`;
    drawKnob(c, last.x, last.y, ang, true);
    c.restore();

    // braided cotton cord: dark edge, body, light side, twist
    c.lineCap = 'round'; c.lineJoin = 'round';
    pathThrough(c, ps);
    c.strokeStyle = '#6f6455'; c.lineWidth = thick + 1.3; c.stroke();
    c.strokeStyle = '#d6ccba'; c.lineWidth = thick; c.stroke();
    const sm = samples(ps, thick * 1.05);
    c.lineWidth = Math.max(.6, thick * .24);
    c.strokeStyle = 'rgba(96,82,64,.55)';
    c.beginPath();
    for (const q of sm){
      if (q.y < -2) continue;
      const nx = -q.ty, ny = q.tx, h = thick * .5;
      c.moveTo(q.x - nx * h - q.tx * h * .7, q.y - ny * h - q.ty * h * .7);
      c.lineTo(q.x + nx * h + q.tx * h * .7, q.y + ny * h + q.ty * h * .7);
    }
    c.stroke();
    // highlight along the lit side
    c.save();
    c.translate(-thick * .2, -thick * .05);
    pathThrough(c, ps);
    c.strokeStyle = 'rgba(255,252,244,.55)'; c.lineWidth = thick * .28; c.stroke();
    c.restore();

    drawKnob(c, last.x, last.y, ang, false);

    // keep the hit target on the knob
    const kx = last.x + Math.cos(ang) * 20 * knobS, ky = last.y + Math.sin(ang) * 20 * knobS;
    hit.style.transform = `translate(${kx}px, ${ky}px)`;
  }

  // the rope sleeps once it hangs still, so it costs nothing while you scroll; touching, pulling or resizing wakes it
  let sleeping = false, still = 0;
  let touchedAt = 0;
  function wake(){ still = 0; touchedAt = performance.now(); if (!sleeping) return; sleeping = false; lastT = 0; acc = 0; requestAnimationFrame(loop); }
  window.__cordWake = wake;
  function loop(now){
    if (!lastT) lastT = now;
    let dt = Math.min((now - lastT) / 1000, 1 / 20); lastT = now;
    updateDrag();
    acc += dt;
    while (acc >= STEP){ step(STEP); acc -= STEP; }
    // left alone, the swing calms a little faster so the rope comes to rest (and stops costing anything) sooner
    if (dropped && live && grab < 0 && now - touchedAt > 2500) for (const q of pts){ q.px += (q.x - q.px) * .06; q.py += (q.y - q.py) * .06; }
    draw();
    let motion = Math.abs(extV) + Math.abs(ext);
    for (const q of pts) motion = Math.max(motion, Math.abs(q.x - q.px) + Math.abs(q.y - q.py));
    if (dropped && live && grab < 0 && motion < .06){ if (++still > 30){ for (const q of pts){ q.px = q.x; q.py = q.y; } sleeping = true; return; } } else still = 0;
    requestAnimationFrame(loop);
  }

  layout();
  // start pulled up out of view; it drops in once the intro has finished
  // folded up above the switch, out of view: it drops and swings into place after the intro
  pts.forEach((p, i) => { p.y = p.py = -HIDDEN - i * seg * .98; p.x = p.px = ax + Math.sin(i * .5) * 1.5; });
  const drop = () => {
    dropped = true;
    for (const p of pts){ p.px = p.x - .45; }       // a slight sideways swing as it falls
    setTimeout(() => { live = true; }, 900);
  };
  if (document.body.classList.contains('ready')) drop();
  else addEventListener('intro:ready', () => setTimeout(drop, 650), { once: true });
  addEventListener('resize', () => { wake(); clearTimeout(layout._t); layout._t = setTimeout(() => { layout(); wake(); }, 100); });
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  requestAnimationFrame(loop);
})();

/* ---------- Doors: hover cracks a door open; click swings it open and carries you through it ---------- */
(function doors(){
  // each door is its own page (/photographer etc.)
  const ROUTES = cfg.slugs.map(s => '/' + s);
  const SLUGS = cfg.slugs;
  // a link like …#photographer lands at the doors and walks straight through that one
  const HASH_DOOR = SLUGS.indexOf(decodeURIComponent(location.hash.slice(1)));
  if (HASH_DOOR >= 0){
    try { history.replaceState(null, '', location.pathname + location.search + '#works'); } catch (e) {}
    addEventListener('intro:ready', () => { warm(HASH_DOOR); setTimeout(() => window.openDoor(HASH_DOOR), 650); }, { once: true });
  }
  const sec = $('#works'); if (!sec) return;
  const units = [...sec.querySelectorAll('.unit')], LAST = units.length - 1;
  const veil = $('#veil');
  const ANG = 70, ANG_WALK = 70;                       // fully open, swung into the room
  let busy = false;

  const doorsState = units.map((u, i) => {
    const door = $('.door', u);
    const s = spring({ tension: 120, friction: 14 }, o => {
      door.style.transform = `rotateY(${Math.max(0, o) * ANG}deg)`;   // the frame's door stop: never swings outward
      u.style.setProperty('--o', Math.max(0, o).toFixed(4));
    });
    return { u, door, s, way: $('.doorway', u) };
  });

  // reveal the doors once the wall scrolls into view
  if ('IntersectionObserver' in window && !reduced){
    sec.classList.add('pre');
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)){
        sec.classList.add('in');
        requestAnimationFrame(() => sec.classList.remove('pre'));
        io.disconnect();
      }
    }, { threshold: .18 });
    io.observe(sec);
  }

  // cursor badge: sits exactly on the pointer (no easing, no travel); only its opacity fades
  const badge = $('#doorCursor');
  let over = false;
  const place = e => { badge.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`; };
  const showBadge = on => { over = on; badge.classList.toggle('on', on); };
  if (canHover){
    addEventListener('pointermove', e => { if (over) place(e); }, { passive: true });
    units.forEach(u => {
      const w = $('.doorway', u);
      w.addEventListener('pointerenter', e => { place(e); if (!busy) showBadge(true); });
      w.addEventListener('pointerleave', () => showBadge(false));
    });
  }

  // fetch the page behind a door as soon as someone shows interest in it
  const warmed = new Set();
  const warm = i => {
    if (warmed.has(i)) return; warmed.add(i);
    loadRoom(i);
  };

  /* The photo wall is loaded, fully painted, inside this page while you stand at the doors.
     Opening the door reveals that same live wall, so there is no page swap to glitch. */
  const wallv = $('#wallv');
  // every door has its own room, loaded inside this page, so stepping in and coming back never reloads anything
  const frames = [], ready = [], TITLES = cfg.titles;
  let frame = null, frameReady = false, cur = 0, inWall = false, pushed = false, savedGap = null;
  function loadRoom(i){
    if (frames[i]) return;
    if (window.__modest){                      // one room on the heap at a time: unmount the others first
      frames.forEach((f, k) => { if (f && k !== i && k !== cur){ f.remove(); frames[k] = null; ready[k] = false; warmed.delete(k); } });
    }
    const f = document.createElement('iframe');
    f.src = ROUTES[i] + '?embed';
    f.title = TITLES[i];
    f.tabIndex = -1;
    f.addEventListener('load', () => { ready[i] = true; if (i === cur) frameReady = true; f.contentWindow?.postMessage({ wall: 'mode', mode: root.dataset.mode === 'dark' ? 'dark' : 'light' }, location.origin === 'null' ? '*' : location.origin); }, { once: true });
    frames[i] = f; wallv.appendChild(f);
  }
  const pick = i => { cur = i; frame = frames[i]; frameReady = !!ready[i]; frames.forEach((f, k) => f && f.classList.toggle('cur', k === i)); };
  const toWall = msg => { try { frame?.contentWindow?.postMessage(msg, location.origin === 'null' ? '*' : location.origin); } catch (e) {} };
  // start fetching the wall once the doors are near, so a click never waits
  if ('IntersectionObserver' in window){
    const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ near.disconnect();
      if (window.__modest) return;             // phones: each room is mounted on demand instead (warm() on hover/focus/open)
      // capable devices still pre-fetch, but one room at a time rather than all five at once
      setTimeout(() => { let k = 0; const step = () => { if (k > LAST) return; warm(k++); setTimeout(step, 1200); }; setTimeout(step, 1500); }, 600); } }, { rootMargin: '200px' });
    // never while the entrance door is playing: loading a room would stall its animation
    if (document.getElementById('loader')) addEventListener('intro:ready', () => setTimeout(() => near.observe(sec), 800), { once: true });
    else near.observe(sec);
  }

  // hovering the doors: promote them to a GPU layer and pre-render them at the zoom the walk-through will use,
  // so clicking has nothing heavy left to do (a paused animation makes the browser raster at its peak scale)
  let warmZoom = null;
  const lift = () => {
    if (sec.classList.contains('lift')) return;
    sec.classList.add('lift');
  };
  sec.addEventListener('pointerenter', lift);
  doorsState.forEach((d, i) => {
    d.way.addEventListener('focus', lift);
    d.way.addEventListener('pointerenter', () => warm(i));
    d.way.addEventListener('focus', () => warm(i));
    if (canHover){
      d.way.addEventListener('mouseenter', () => { if (!busy) d.s.set(.1); });
      d.way.addEventListener('mouseleave', () => { if (!busy) d.s.set(0); });
    }
    d.way.addEventListener('click', () => enter(i));
  });

  // from the nav or a link: go down to the doors, face the right one, then open it and walk in
  // what each door holds: shown beside the door on hover (desktop), under the swipe hint on phones
  const INFO = cfg.info;
  const dinfo = $('#dinfo'), wallEl = $('.doors__wall', sec), MOB = matchMedia('(max-width: 639.98px)');
  units.forEach((u, i) => $('.doorway', u).setAttribute('aria-description', INFO[i][1] + ': ' + INFO[i][2].join(', ')));
  const setInfo = i => { dinfo.querySelector('.dinfo__h').textContent = INFO[i][0]; dinfo.querySelector('.dinfo__t').textContent = INFO[i][1]; dinfo.querySelector('.dinfo__p').innerHTML = INFO[i][2].map(s => `<li>${s}</li>`).join(''); };
  if (canHover){
    // one source of truth: whichever door is under the pointer right now (re-checked on every move and scroll),
    // so the description can never be left behind however fast the cursor travels
    let active = -1, token = 0, px = -1, py = -1;
    const show = i => {
      const my = ++token;
      units.forEach((u, k) => u.classList.toggle('on', k === i));
      sec.classList.add('focus');
      const visible = units.filter(u => getComputedStyle(u).visibility !== 'hidden');
      const vi = visible.indexOf(units[i]); if (vi < 0) return;
      const wr = wallEl.getBoundingClientRect(), r = units[i].getBoundingClientRect();
      const toRight = vi < 2 && visible[vi + 2];
      let left, right;
      if (toRight || vi >= 2){
        // over the two faded doors beside it
        const a = toRight ? visible[vi + 1].getBoundingClientRect() : visible[vi - 2].getBoundingClientRect();
        const b = toRight ? visible[vi + 2].getBoundingClientRect() : visible[vi - 1].getBoundingClientRect();
        left = Math.min(a.left, b.left); right = Math.max(a.right, b.right);
      } else {
        // fewer doors on the wall: the wider stretch of wall beside the door
        const pad = 32, gap = 24, edgeL = Math.max(wr.left, 0) + pad, edgeR = Math.min(wr.right, innerWidth) - pad;
        const L = r.left - gap - edgeL, R = edgeR - (r.right + gap);
        if (R > L){ left = r.right + gap; right = edgeR; } else { left = edgeL; right = r.left - gap; }
      }
      const place = () => {
        if (my !== token || active !== i) return;          // something newer happened: do nothing
        setInfo(i);
        const w = Math.min(right - left, 22 * 16);
        dinfo.style.width = w + 'px';
        // set close beside the door it describes (on whichever side the space is), not adrift in the middle of that space
        const near = 40, beforeDoor = right <= r.left + 1;
        const x = beforeDoor ? Math.max(left, r.left - near - w) : Math.min(right - w, r.right + near);
        dinfo.style.left = (x - wr.left) + 'px';
        dinfo.style.top = (r.top - wr.top + r.height * .5 - dinfo.offsetHeight / 2) + 'px';
        dinfo.classList.add('on');
      };
      if (dinfo.classList.contains('on')){ dinfo.classList.remove('on'); setTimeout(place, 130); } else place();
    };
    const hide = () => { token++; sec.classList.remove('focus'); units.forEach(u => u.classList.remove('on')); dinfo.classList.remove('on'); };
    const set = i => { if (busy) i = -1; if (i === active) return; active = i; if (i < 0) hide(); else show(i); };
    const under = el => { const w = el && el.closest ? el.closest('.doorway') : null; return w ? units.findIndex(u => u.contains(w)) : -1; };
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; set(under(e.target)); }, { passive: true });
    addEventListener('scroll', () => { if (px >= 0) set(under(document.elementFromPoint(px, py))); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => set(-1));
    addEventListener('blur', () => set(-1));
    units.forEach((u, i) => {
      const w = $('.doorway', u);
      w.addEventListener('focus', () => { if (w.matches(':focus-visible')) set(i); });
      w.addEventListener('blur', () => { if (px < 0 || under(document.elementFromPoint(px, py)) !== i) set(-1); });
    });
    window.__doorHover = set;
  } else if (!MOB.matches) dinfo.style.display = 'none';

  // phones: the wall stays pinned while you scroll; each stretch of scrolling (or a sideways swipe) moves one door along
  const mRow = $('.doors__row', sec);
  let mIdx = 0, mForce = -1, mShown = -1;
  const mSpan = () => Math.max(1, sec.offsetHeight - innerHeight);
  const mobY = i => sec.getBoundingClientRect().top + pageYOffset + (Math.min(LAST, Math.max(0, i)) / LAST) * mSpan();
  const mDots = $('.doors__dots', sec);
  let mCur = 0, mRaf = 0, mLast = 0, mSettle = 0, swipeLock = 0;
  // scroll progress across the pinned wall → a door position that rests on each door and glides between them
  const mDwell = f => { const i = Math.floor(f), t = f - i, u = Math.min(1, Math.max(0, (t - .2) / .6)); return i + u * u * (3 - 2 * u); };
  const mProgress = () => Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / mSpan()));
  const mTarget = () => mForce >= 0 ? mForce : mDwell(mProgress() * LAST);
  function mShow(i){
    if (i === mShown) return;
    mShown = i; setInfo(i);
    mDots?.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === Math.min(LAST, i)));
    dinfo.getAnimations().forEach(a => a.cancel());
    if (!reduced) dinfo.animate([{ opacity: 0, transform: 'translateY(.4rem)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function mFrame(now){
    mRaf = 0;
    if (!MOB.matches){ mRow.style.transform = ''; return; }
    const dt = Math.min(64, now - (mLast || now)); mLast = now;
    const t = mTarget();
    mCur = reduced ? t : mCur + (t - mCur) * Math.min(1, dt / 1000 * 10);
    mCur = Math.max(t - 1, Math.min(t + 1, mCur));
    if (Math.abs(t - mCur) < .001) mCur = t;
    const step = units[1].offsetLeft - units[0].offsetLeft;
    mRow.style.transform = `translate3d(${(-mCur * step).toFixed(2)}px,0,0)`;
    mIdx = Math.round(t); mShow(mForce >= 0 ? mForce : mIdx);
    if (mCur !== t) mRaf = requestAnimationFrame(mFrame);
  }
  function mApply(){ if (!mRaf) mRaf = requestAnimationFrame(mFrame); }
  // the door takes exactly the height left under the text; on short screens the checklist steps aside for it
  const mPin = $('.doors__pin', sec);
  function mSize(){
    if (!MOB.matches){ mPin.style.removeProperty('--uw'); sec.classList.remove('compact'); return; }
    const fit = () => {
      const pr = mPin.getBoundingClientRect(), rr = mRow.getBoundingClientRect();
      const avail = pr.bottom - rr.top - parseFloat(getComputedStyle(mRow).paddingTop) - 2;
      return Math.min(innerWidth * .6, avail / 2.25);
    };
    sec.classList.remove('compact');
    let w = fit();
    if (w < 150){ sec.classList.add('compact'); w = fit(); }
    mPin.style.setProperty('--uw', Math.max(110, w).toFixed(1) + 'px');
    mApply();
  }
  mSize(); addEventListener('resize', mSize); document.fonts?.ready.then(mSize);
  // when scrolling stops part-way between two doors, ease the page onto the nearest one
  const mGo = top => window.__snapTo(top);
  function mFromScroll(){
    if (!MOB.matches || busy) return;
    mApply();
    clearTimeout(mSettle);
    mSettle = setTimeout(function settle(){
      if (window.__touching){ mSettle = setTimeout(settle, 120); return; }
      if (busy || mForce >= 0 || performance.now() < swipeLock) return;
      const r = sec.getBoundingClientRect(); if (r.top > 0 || r.bottom < innerHeight) return;   // only while the wall is pinned
      const want = mobY(Math.round(mProgress() * LAST));
      if (Math.abs(pageYOffset - want) > 2) mGo(want);
    }, 220);
  }
  addEventListener('scroll', mFromScroll, { passive: true });
  addEventListener('resize', () => { mFromScroll(); mApply(); });
  // a sideways swipe steps exactly one door from where the finger landed, however much the page moved meanwhile
  let tx0 = 0, ty0 = 0, i0 = 0;
  sec.addEventListener('touchstart', e => { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; i0 = Math.round(mProgress() * LAST); }, { passive: true });
  sec.addEventListener('touchend', e => {
    if (!MOB.matches || busy || mForce >= 0) return;
    const dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    const to = Math.min(LAST, Math.max(0, i0 + (dx < 0 ? 1 : -1)));
    swipeLock = performance.now() + 700;
    mGo(mobY(to));
  }, { passive: true });
  if (MOB.matches){ mShown = -1; mShow(0); dinfo.classList.add('on'); mCur = mTarget(); mApply(); }
  MOB.addEventListener?.('change', () => { mForce = -1; mShown = -1; mFromScroll(); mApply(); if (MOB.matches) dinfo.classList.add('on'); });

  window.openDoor = i => {
    if (busy || inWall) return;
    const top = MOB.matches ? mobY(i) : sec.getBoundingClientRect().top + pageYOffset;
    const far = Math.abs(pageYOffset - top) > 4;
    if (far){ if (lenis) lenis.scrollTo(top, { duration: .9, easing: x => 1 - Math.pow(1 - x, 3) }); else scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' }); }
    const t0 = performance.now();
    warm(i);
    const settle = () => {
      if (Math.abs(pageYOffset - top) > 24 && performance.now() - t0 < 1500) return requestAnimationFrame(settle);   // open as the scroll lands, not after its tail
      if (!ready[i] && performance.now() - t0 < 4000) return requestAnimationFrame(settle);   // the room is still loading
      let wait = 0;
      if (MOB.matches){
        const before = mForce >= 0 ? mForce : mIdx;
        mIdx = i; mApply();
        if (i !== before) wait = reduced ? 0 : 560;
      }
      setTimeout(() => enter(i), wait);
    };
    requestAnimationFrame(settle);
  };
  function enter(i){
    if (busy) return;
    busy = true; warm(i); lift();
    showBadge(false);
    window.__doorHover?.(-1); sec.classList.remove('focus'); units.forEach(u => u.classList.remove('on')); dinfo.classList.remove('on');
    const d = doorsState[i];
    doorsState.forEach((o, k) => { if (k !== i) o.s.set(0); });
    d.u.classList.add('press');
    setTimeout(() => d.u.classList.remove('press'), 380);
    setTimeout(() => d.s.set(ANG_WALK / ANG), reduced ? 0 : 170);
    setTimeout(() => through(i), reduced ? 0 : 760);
  }

  // walk through: the whole wall scales up around the lit gap beside the open door until
  // the room behind fills the screen, then the room's own page takes over from the same picture
  // walking through: one GPU-only move. The wall of doors scales up around the dark gap beside the
  // open door until that darkness fills the screen; then the room's photos float in out of it.
  let zoom = null, darkAnim = null, walk = null, walkRaf = 0, walkT = null;
  const dark = $('#passage'), shade = $('#shade');
  // freezes scrolling without touching layout (a layout change here is what caused a stall)
  const swallow = e => e.preventDefault();
  const keysStop = e => { if (['ArrowDown','ArrowUp','PageDown','PageUp',' ','Home','End'].includes(e.key) && !inWall) e.preventDefault(); };
  function holdScroll(on){
    if (on){ lenis?.stop(); addEventListener('wheel', swallow, { passive: false }); addEventListener('touchmove', swallow, { passive: false }); addEventListener('keydown', keysStop); }
    else { lenis?.start(); removeEventListener('wheel', swallow); removeEventListener('touchmove', swallow); removeEventListener('keydown', keysStop); }
  }
  function through(i){
    const u = units[i];
    const r = $('.opening', u).getBoundingClientRect();
    const dr = $('.door', u).getBoundingClientRect();
    const gapL = Math.min(Math.max(dr.right, r.left), r.right - 6);
    const gw = Math.max(r.right - gapL, 10), gh = r.height;
    const cx = (gapL + r.right) / 2, cy = r.top + gh * .5;
    const s = Math.min(60, Math.max(innerWidth / gw, innerHeight / gh) * 1.25);
    holdScroll(true);
    $('#cord')?.classList.add('away'); $('.hdr')?.classList.add('away');
    const ox = cx - gapL, oy = cy - r.top;
    const cover = Math.max(cx / ox, (innerWidth - cx) / (r.right - cx), cy / oy, (innerHeight - cy) / (r.bottom - cy)) * 1.08;
    const timing = { duration: reduced ? 1 : 1600, easing: 'cubic-bezier(.5,0,.75,1)', fill: 'forwards' };
    const sr = sec.getBoundingClientRect();
    sec.style.transformOrigin = `${cx - sr.left}px ${cy - sr.top}px`;
    sec.classList.add('through');
    const tx = innerWidth / 2 - cx, ty = innerHeight / 2 - cy;
    // walk straight through the doorway: the whole scene scales up around the gap, so the frame and door
    // slide out past the left and right edges and the room's own darkness is all that's left.
    // Driven per frame (not as a CSS animation) so the browser scales the existing layer instead of
    // re-rendering the scene at its final zoom first, which is what used to stall.
    const sEnd = Math.max(innerWidth / gw, innerHeight / gh) * 1.15;
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const zoomOf = e => Math.exp(Math.log(sEnd) * e);                        // even speed of approach
    const t0 = performance.now(), D = reduced ? 1 : 1500;
    let handed = false;
    const step = now => {
      const p = Math.min(1, (now - t0) / D), e = ease(p), sc = zoomOf(e);
      const f = Math.min(1, e * 1.6);                                            // drift the door to the centre early on
      sec.style.transform = `translate(${tx * f}px, ${ty * f}px) scale(${sc})`;
      // the moment the dark covers the whole screen, the room takes over: no waiting in the blank
      if (!handed && (sc >= sEnd / 1.15 || p >= 1)){ handed = true; handoff(); }
      if (p < 1) walkRaf = requestAnimationFrame(step);
    };
    walkRaf = requestAnimationFrame(step);
    // as the dark fills the screen, the room takes over (same black, so it's invisible) and the photos start to float in
    function handoff(){
      pick(i);
      if (frameReady){
        wallv.classList.add('on');
        setTimeout(() => {
          inWall = true;
          wallv.classList.add('live');
          try { history.pushState({ wall: 1 }, '', ROUTES[i]); pushed = true; } catch (e) { pushed = false; }
          document.title = TITLES[i] + ' — ' + cfg.first;
          toWall({ wall: 'enter' });
          try { frame.contentWindow.focus(); } catch (e) {}
        }, 0);
      } else {
        veil.innerHTML = ''; veil.className = 'veil veil--glow'; veil.style.clipPath = 'none'; veil.style.transition = 'none'; veil.hidden = false;
        requestAnimationFrame(() => { location.href = ROUTES[i]; });
      }
    }
  }

  // leaving the room: photos sink back into the dark, you back out of the doorway, the door swings shut
  function leaveWall(){
    if (!inWall) return;
    inWall = false;
    wallv.classList.remove('live');
    document.title = DOC_TITLE;
    const d = doorsState[cur];
    toWall({ wall: 'exit' });
    setTimeout(() => {
      wallv.classList.remove('on');
      setTimeout(() => {
        cancelAnimationFrame(walkRaf);
        const from = sec.style.transform, back = { finished: new Promise(res => {
          const m = /translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([\d.]+)\)/.exec(from) || [0, 0, 0, 1];
          const X = +m[1], Y = +m[2], S = +m[3], t0 = performance.now(), D = reduced ? 1 : 1300;
          const ease = x => 1 - Math.pow(1 - x, 3);
          const step = now => {
            const p = Math.min(1, (now - t0) / D), e = ease(p);
            const sc = Math.exp(Math.log(S) * (1 - e));
            sec.style.transform = `translate(${X * (1 - e)}px, ${Y * (1 - e)}px) scale(${sc})`;
            if (p < 1) requestAnimationFrame(step); else { sec.style.transform = ''; res(); }
          };
          requestAnimationFrame(step);
        }) };
        back.finished.then(() => {
          cancelAnimationFrame(walkRaf); sec.style.transform = ''; dark.hidden = true; shade.hidden = true;
          sec.classList.remove('through', 'lift'); sec.style.transformOrigin = '';
          d.s.set(0);
          $('#cord')?.classList.remove('away'); $('.hdr')?.classList.remove('away');
          busy = false;
          holdScroll(false);
          toWall({ wall: 'reset' });
          if (afterLeave){ const f = afterLeave; afterLeave = null; setTimeout(f, 60); }
          d.way.focus({ preventScroll: true });
        });
      }, reduced ? 0 : 360);
    }, reduced ? 0 : 520);
  }
  const DOC_TITLE = document.title;
  let afterLeave = null;
  addEventListener('message', e => {
    if (e.source !== frame?.contentWindow || !e.data) return;
    if (e.data.wall === 'go'){
      // a link in the room's navbar or footer
      const to = String(e.data.to || '');
      if (to === 'contact'){ openModal(); return; }                         // the request form opens right over the room
      const n = to.startsWith('door:') ? +to.slice(5) : -1;
      if (n === cur) return;
      afterLeave = () => { if (n >= 0) window.openDoor(n); else scrollToId(to === 'about' ? 'about' : 'home'); };
    } else if (e.data.wall !== 'close') return;
    if (pushed){ pushed = false; history.back(); } else leaveWall();
  });
  addEventListener('popstate', () => { if (inWall && !(history.state && history.state.wall)){ pushed = false; leaveWall(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && inWall && $('#modal').hidden && $('#navm').hidden){ if (pushed){ pushed = false; history.back(); } else leaveWall(); } });
  // keep the room's light/dark in step with the cord
  new MutationObserver(() => frames.forEach(f => { try { f?.contentWindow?.postMessage({ wall: "mode", mode: root.dataset.mode === "dark" ? "dark" : "light" }, location.origin === 'null' ? '*' : location.origin); } catch (e) {} }))
    .observe(root, { attributes: true, attributeFilter: ['data-mode'] });

  // coming back with the browser's Back button: put the wall and the door back as they were
  addEventListener('pageshow', e => {
    if (!busy && !e.persisted) return;
    cancelAnimationFrame(walkRaf); dark.hidden = true; shade.hidden = true;
    sec.classList.remove('through'); sec.style.transform = ''; sec.style.transformOrigin = ''; reveal(false);
    veil.classList.remove('on'); veil.hidden = true; veil.style.clipPath = ''; veil.innerHTML = '';
    wallv.classList.remove('on','live'); wallv.style.clipPath = '';
    $('#cord')?.classList.remove('away'); $('.hdr')?.classList.remove('away');
    doorsState.forEach(d => d.s.set(0));
    if (busy){ busy = false; startScroll(); }
  });
})();

/* ---------- PageLoader: Ashek's double door. A gold dot becomes "!", flips into the "i" of Rabbani and writes his name;
   light leaks through the seam, the door swings open onto the hero, and "Ashek." flies into "Hi, I'm Ashek." ---------- */
const loader = $('#loader');
const heroName = $('#heroName'), heroHi = $('#heroHi'), heroLine = heroName?.parentElement;
// the door plays on every page load, as in the mockup. Only coming back from a door's page (#works) skips it,
// so you stand in front of the doors again (#about and #contact come from a room's navbar and footer links)
if (['#works', '#about', '#contact'].includes(location.hash)){
  loader.remove();
  document.body.classList.add('ready');
  const wantContact = location.hash === '#contact';
  requestAnimationFrame(() => {
    if (wantContact) setTimeout(() => openModal(), 400);
    if (location.hash){
      const el = $(location.hash === '#about' ? '#about' : '#works');
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + pageYOffset);
    }
    dispatchEvent(new Event('intro:ready'));
  });
} else {
  // a reload part-way down the page still starts at the top, so the door opens onto the hero
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  window.scrollTo(0, 0);
  stopScroll();
  const anims = [];
  // whatever happens in the intro, the site always opens: any error, or an intro that hasn't finished in 9 s, lets you straight in
  let introDone = false;
  const bailOut = () => {
    if (introDone) return; introDone = true;
    anims.forEach(a => { try { a.cancel(); } catch (e) {} });
    if (heroLine) ['transition', 'transform', 'opacity'].forEach(p => heroLine.style.removeProperty(p));
    try { loader.remove(); } catch (e) {}
    document.body.classList.add('ready'); startScroll(); dispatchEvent(new Event('intro:ready'));
  };
  window.__introBail = bailOut;
  setTimeout(bailOut, 9000);
  // the intro always plays out: a stray click doesn't cut it short. Escape still jumps to the end, for keyboard users.
  const skip = () => { anims.forEach(a => { try { a.finish(); } catch (e) {} }); bailOut(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !introDone) skip(); });

  const A = (el, frames, o) => {
    const a = el.animate(frames, { duration: o.d, delay: o.at || 0, easing: o.ease || 'linear', fill: o.fill || 'both' });
    anims.push(a); return a;
  };
  // the mockup's timeline (mockups/preloader.html), step for step
  const T = { dot: 0, stem: 620, flip: 1150, letters: 1330, seam: 2650, fly: 2950, leaves: 3050, land: 3750, rise: 3350 };

  const play = () => {
    if (introDone) return;
    if (reduced){
      A(loader, [{ opacity: 1 }, { opacity: 0 }], { at: 300, d: 400, fill: 'forwards' });
      setTimeout(bailOut, 750);
      return;
    }
    const word = $('#ldWord'), dot = $('#ldDot'), stem = $('#ldStem'), iMark = $('#ldI'), k = $('#ldK');
    const letters = [...loader.querySelectorAll('.ld__l')], blur = !root.classList.contains('lite');

    // the hero's first line stays put; "Hi, I'm" rises with the rest, and "Ashek." arrives from the door
    if (heroLine) Object.assign(heroLine.style, { transition: 'none', transform: 'none', opacity: '1' });

    const kRight = k.offsetLeft + k.offsetWidth, dx = kRight - iMark.offsetLeft;
    // the flight to "Ashek" in the hero, measured on its text alone (and measured again just before take-off)
    const flight = () => {
      // the word's own place on the door, without whatever slide it is in the middle of (its origin is its top-left)
      const b = word.getBoundingClientRect(), m = new DOMMatrixReadOnly(getComputedStyle(word).transform === 'none' ? undefined : getComputedStyle(word).transform);
      const from = { left: b.left - m.e, top: b.top - m.f, height: b.height / (m.d || 1) };
      let to = heroName.getBoundingClientRect();
      const txt = heroName.firstChild;
      // just the name, without its full stop (React may render "Ashek" and "." as two separate text nodes)
      if (txt && txt.nodeType === 3 && txt.length > 1){ const r = document.createRange(), end = txt.data.endsWith('.') ? txt.length - 1 : txt.length; r.setStart(txt, 0); r.setEnd(txt, end); to = r.getBoundingClientRect(); }
      const s = to.width / kRight;
      return [{ transform: 'none' }, { transform: `translate(${to.left - from.left}px,${to.top - from.top + (to.height - from.height * s) / 2}px) scale(${s})` }];
    };
    const d0 = dot.getBoundingClientRect(), shift = innerWidth / 2 - (d0.left + d0.width / 2);
    const ink = getComputedStyle(heroName).color;

    // the "!" starts in the middle of the door; the word glides into place as its letters come out
    A(word, [{ transform: `translateX(${shift}px)` }, { transform: 'none' }], { at: T.letters - 60, d: 1250, ease: 'cubic-bezier(.65,0,.25,1)' });

    // a thin gold ring that spreads out from wherever something lands
    const ripple = (at, size) => {
      const r = document.createElement('i'); r.className = 'ld__ring';
      r.style.left = (dot.offsetLeft + dot.offsetWidth / 2) + 'px'; r.style.top = (dot.offsetTop + dot.offsetHeight / 2) + 'px';
      iMark.appendChild(r);
      A(r, [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { opacity: .85, offset: .08 }, { transform: `translate(-50%,-50%) scale(${size})`, opacity: 0 }],
        { at, d: 900, ease: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
    };

    // 1 · a gold dot drops: stretched by its speed on the way down, squashed flat where it lands, then two settling bounces
    const HIT = Math.round(820 * .46);
    A(dot, [
      { transform: 'translateY(-72vh) scale(.72,1.8)', easing: 'cubic-bezier(.45,0,.85,.35)' },
      { transform: 'translateY(0) scale(1.55,.52)', offset: .46, easing: 'cubic-bezier(.15,.75,.35,1)' },
      { transform: 'translateY(-.55em) scale(.9,1.14)', offset: .68, easing: 'cubic-bezier(.5,0,.8,.45)' },
      { transform: 'translateY(0) scale(1.18,.84)', offset: .84, easing: 'cubic-bezier(.2,.8,.3,1)' },
      { transform: 'translateY(-.06em) scale(.98,1.02)', offset: .93 },
      { transform: 'none' }], { at: T.dot, d: 820 });
    ripple(T.dot + HIT, 7);

    // 2 · a gold bar falls onto it, stretched the same way, and lands with a thud that squashes the dot: "!"
    const SHIT = Math.round(480 * .7);
    A(stem, [
      { transform: 'translateY(-78vh) scaleY(1.4)', easing: 'cubic-bezier(.45,0,.85,.35)' },
      { transform: 'translateY(.05em) scaleY(.8)', offset: .7, easing: 'cubic-bezier(.2,.8,.3,1)' },
      { transform: 'translateY(-.02em) scaleY(1.05)', offset: .86 },
      { transform: 'none' }], { at: T.stem, d: 480 });
    A(dot, [{ transform: 'none' }, { transform: 'translateY(.05em) scale(1.22,.8)', offset: .35 }, { transform: 'none' }], { at: T.stem + SHIT, d: 300, ease: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    ripple(T.stem + SHIT, 4.5);

    // 3 · the "!" flips over into the gold "i" of Rabbani; the name rises out of it, letter by letter
    A(iMark, [
      { transform: 'rotate(0deg)', easing: 'cubic-bezier(.5,0,.75,0)' },
      { transform: 'rotate(205deg)', offset: .62, easing: 'cubic-bezier(.25,1,.5,1)' },
      { transform: 'rotate(176deg)', offset: .82 },
      { transform: 'rotate(180deg)' }], { at: T.flip, d: 600, fill: 'forwards' });
    letters.reverse().forEach((l, i) => A(l, blur ? [
      { opacity: 0, transform: 'translate3d(.1em,.35em,0) rotateX(-95deg)', filter: 'blur(6px)' },
      { opacity: 1, transform: 'translate3d(0,-.04em,0) rotateX(14deg)', filter: 'blur(0px)', offset: .6 },
      { opacity: 1, transform: 'none', filter: 'blur(0px)' }] : [
      { opacity: 0, transform: 'translate3d(.1em,.35em,0) rotateX(-95deg)' },
      { opacity: 1, transform: 'translate3d(0,-.04em,0) rotateX(14deg)', offset: .6 },
      { opacity: 1, transform: 'none' }], { at: T.letters + i * 60, d: 800, ease: 'cubic-bezier(.2,.75,.25,1)' }));

    // 4 · light leaks through the seam; "Rabban" steps back and the "i" swings down into the full stop
    const seam = $('#ldSeam'), glow = $('#ldGlow');
    A(seam, [{ opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, transform: 'scaleY(1)', offset: .5 }, { opacity: 1, transform: 'scaleY(1)' }], { at: T.seam, d: 500, ease: 'cubic-bezier(.65,0,.35,1)' });
    A(seam, [{ opacity: 1 }, { opacity: 0 }], { at: T.leaves, d: 500, ease: 'ease-in', fill: 'forwards' });
    loader.querySelectorAll('.ld__r').forEach((l, i) => A(l, blur ? [{ opacity: 1, transform: 'none', filter: 'blur(0px)' }, { opacity: 0, transform: 'translateY(.2em)', filter: 'blur(6px)' }]
      : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(.2em)' }], { at: T.fly - 240 + i * 25, d: 260, ease: 'ease-in', fill: 'forwards' }));
    A(stem, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scaleY(0)' }], { at: T.fly - 200, d: 220, ease: 'ease-in', fill: 'forwards' });
    A(iMark, [{ transform: 'translateX(0px) rotate(180deg)' }, { transform: `translateX(${dx}px) rotate(360deg)` }], { at: T.fly - 190, d: 520, ease: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    // the gold dot stays gold: it becomes the gold full stop of "Ashek." in the hero
    const stop = heroName.querySelector('.hdot'), stopColor = stop ? getComputedStyle(stop).color : ink;
    A(dot, [{ backgroundColor: getComputedStyle(dot).backgroundColor }, { backgroundColor: stopColor }], { at: T.fly + 300, d: 400, fill: 'forwards' });

    // 5 · the double door swings open (its light spreading to both sides), and the name flies into "Hi, I'm Ashek."
    const LEAF = { at: T.leaves, d: 1150, ease: 'cubic-bezier(.62,0,.18,1)', fill: 'forwards' };
    A($('#ldLeafL'), [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-96deg)' }], LEAF);
    A($('#ldLeafR'), [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(96deg)' }], LEAF);
    loader.querySelectorAll('.ld__shade').forEach(el => A(el, [{ opacity: 0 }, { opacity: .3 }], LEAF));
    A(glow, [
      { opacity: 0, transform: 'scaleX(.03)' },
      { opacity: 1, transform: 'scaleX(.55)', offset: .35 },
      { opacity: 0, transform: 'scaleX(1.8)' }], { at: T.leaves - 60, d: 1100, ease: 'cubic-bezier(.33,0,.2,1)', fill: 'forwards' });
    const fly = A(word, flight(), { at: T.fly, d: 820, ease: 'cubic-bezier(.75,0,.2,1)', fill: 'forwards' });
    setTimeout(() => { try { if (!introDone && (fly.currentTime || 0) < T.fly) fly.effect.setKeyframes(flight()); } catch (e) {} }, T.fly - 150);

    // the hand-over: once the serif name has landed exactly over the hero's, a line of gold light sweeps across it.
    // Behind the line the name is already set in the hero's type, ahead of it it is still the serif: re-typeset, letter by letter
    const WIPE = { at: T.fly + 820 + 60, d: 640, ease: 'cubic-bezier(.65,0,.35,1)' };       // starts once the flight has fully landed
    const vis = kRight + iMark.offsetWidth + 2;                   // "Ashek" plus its full stop, in the word's own (unscaled) pixels
    A(word, [{ clipPath: `inset(-45% -10% -45% ${-.08 * vis}px)` }, { clipPath: `inset(-45% -10% -45% ${1.06 * vis}px)` }], { ...WIPE, fill: 'forwards' });
    A(heroName, [{ clipPath: 'inset(-30% 106% -30% -8%)' }, { clipPath: 'inset(-30% -8% -30% -8%)' }], WIPE);
    const hr = heroName.getBoundingClientRect(), line = document.createElement('i');
    line.className = 'ld__wipe';
    Object.assign(line.style, { left: hr.left + 'px', top: (hr.top - hr.height * .12) + 'px', height: (hr.height * 1.24) + 'px' });
    loader.appendChild(line);
    A(line, [{ transform: `translateX(${-.08 * hr.width}px)`, opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .82 },
      { transform: `translateX(${1.08 * hr.width}px)`, opacity: 0 }], WIPE);
    A(loader, [{ opacity: 1 }, { opacity: 0 }], { at: WIPE.at + WIPE.d, d: 1, fill: 'forwards' });

    // the rest of the hero rises in around it (it was drawn behind the closed door, only held out of sight until now)
    const RISE = { d: 800, ease: 'cubic-bezier(.16,1,.3,1)' };
    const rise = [$('.hdr'), $('.hero .eyebrow') || $('.eyebrow'), heroHi, $('.hero .soft') || $('.soft'), $('.ctas'), $('.hero__bar')];
    rise.forEach((el, i) => { if (el) A(el, [{ opacity: 0, translate: '0 1.2rem' }, { opacity: 1, translate: '0 0' }], { at: T.rise + i * 70, ...RISE }); });
    const fig = $('#fig');
    if (fig) A(fig, [{ opacity: 0, translate: '0 2.5rem' }, { opacity: 1, translate: '0 0' }], { at: T.rise + 120, d: 1100, ease: 'cubic-bezier(.16,1,.3,1)' });
    const cal = $('#cal'), calBody = cal && cal.querySelector('.cal__body');
    if (cal) A(cal, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1 }], { at: T.land + 150, d: 900 });
    if (calBody) A(calBody, [{ rotate: '1 0 0 -95deg' }, { rotate: '1 0 0 12deg', offset: .7 }, { rotate: '1 0 0 0deg' }], { at: T.land + 150, d: 900, ease: 'cubic-bezier(.2,.8,.25,1)' });

    iMark.style.visibility = 'visible';                     // the gold mark appears only once its fall has begun
    Promise.all(anims.map(a => a.finished)).then(bailOut, () => {});
  };

  try {
    // the name is set in Fraunces: wait for it (and the page's own font), but never long
    const fonts = document.fonts ? Promise.all([document.fonts.load("380 100px 'Fraunces'"), document.fonts.ready]) : Promise.resolve();
    // the hero takes its first (heavy) draw behind the still-closed door, before anything moves
    const go = () => {
      if (introDone) return;
      document.body.classList.add('ready');
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { try { play(); } catch (e) { bailOut(); } }, 220)));
    };
    Promise.race([fonts, new Promise(r => setTimeout(r, 1500))]).then(go, go);
  } catch (e) { bailOut(); }
}

/* ---------- Clean routes: the address bar reads /home, /work or /my-story as you move through the page ---------- */
(() => {
  if (!true || location.protocol === 'file:') return;
  const dir = location.pathname.replace(/[^/]*$/, '');            // where the site lives (root or a subfolder)
  const ROUTE = { home: 'home', works: 'work', about: 'my-story' };
  let cur = '';
  const set = name => {
    if (name === cur || (history.state && history.state.wall)) return;   // never while a door's page is open
    cur = name;
    try { history.replaceState(history.state, '', dir + ROUTE[name]); } catch (e) {}
  };
  const first = location.hash === '#about' ? 'about' : location.hash === '#works' ? 'works' : 'home';
  addEventListener('intro:ready', () => {
    set(first);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(e.target.id === 'works' ? 'works' : e.target.id === 'about' ? 'about' : 'home'); }),
      { rootMargin: '-45% 0px -45% 0px' });
    ['home', 'works', 'about'].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }, { once: true });
})();

/* ---------- Ability card: the ThreeUI holo card where the device can carry it, a light CSS card where it can't ---------- */
(() => {
  const layer = $('#holo'), open = $('#holoOpen'), fig = $('#fig');
  if (!layer || !open) return;
  const SRC = 'ability-card/';
  const ld = $('#holoLd'), pct = $('#holoPct'), lite = $('#holoLite'), hc = $('#hc');
  const n = navigator;
  // the ThreeUI card is the card, on every device. It may take a moment to load, and it is allowed to.
  // The layered CSS card below is kept for one case only: a browser with no WebGL at all, or an engine that fails outright.
  const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  let frame = null, back = null, timer = 0, isOpen = false, useLite = true,   // the layered CSS card, on every device
      _hasGL = hasGL, liteReady = null, openT = 0, handing = false;
  const progress = p => { ld.style.setProperty('--p', p); pct.textContent = Math.round(p * 100) + '%'; };
  // the light card's faces, decoded before it is shown so it never appears half-drawn
  // the faces are marked lazy so their weight never lands on a visit that gets the 3D card;
  // asking for them switches them on and waits for them to decode
  const decodeLite = () => liteReady || (liteReady = Promise.all([...lite.querySelectorAll('img')].map(im => {
    im.loading = 'eager';
    return im.decode ? im.decode().catch(() => {}) : Promise.resolve();
  })));
  // the numbers run up to their values while the gauges fill
  const nums = [...lite.querySelectorAll('.hf__n')];
  function countUp(){
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    nums.forEach((el, k) => {
      const to = +el.dataset.v, t0 = performance.now() + 700 + k * 100;
      el.textContent = '0';
      const tick = now => {
        const p = Math.min(1, Math.max(0, (now - t0) / 1300));
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 4))));
        if (p < 1 && isOpen) requestAnimationFrame(tick); else el.textContent = String(to);
      };
      requestAnimationFrame(tick);
    });
  }
  function showLite(){
    if (!isOpen) return;
    useLite = true; clearTimeout(timer);
    lite.hidden = false; lite.classList.remove('in');
    let creep = .1; const cr = setInterval(() => { creep = Math.min(.92, creep + (1 - creep) * .18); if (!ld.classList.contains('gone')) progress(creep); }, 140);
    decodeLite().then(() => {
      clearInterval(cr); if (!isOpen) return;
      progress(1);
      setTimeout(() => {
        if (!isOpen) return;
        lite.classList.add('in'); ld.classList.add('out'); countUp();
        hc.classList.remove('flip', 'live'); spin(true);
        setTimeout(() => { if (frame){ frame.remove(); frame = null; } }, 520);   // the 3D card leaves only once the light one covers it
        setTimeout(() => hc.focus({ preventScroll: true }), 360);
      }, Math.max(300, 950 - (performance.now() - openT)));   // the outline finishes drawing before the card replaces it
    });
  }
  function show(){
    if (isOpen) return; isOpen = true; openT = performance.now(); handing = false;
    back = document.activeElement;
    layer.hidden = false; stopScroll();
    ld.classList.remove('out', 'gone'); progress(0); lite.hidden = true; lite.classList.remove('in');
    (function(){var d=-(Date.now()%2400)+'ms';document.querySelectorAll('.cl__shine').forEach(function(e){e.style.animationDelay=d;});})();
    requestAnimationFrame(() => layer.classList.add('on'));
    if (useLite){ showLite(); return; }
    frame = document.createElement('iframe');
    frame.title = cfg.name + "'s ability card";
    frame.setAttribute('sandbox', 'allow-scripts');   // the claude.ai viewer only loads its own files into a same-origin frame
    frame.loading = 'eager';
    if (window.__ONEFILE && window.__ONEFILE.holo) frame.srcdoc = window.__ONEFILE.holo; else frame.src = SRC;
    layer.appendChild(frame);
    // a long rope on the web, where everything the card needs sits next to it; shorter in the single
    // file, whose engine comes from the network and so can simply be out of reach
    timer = setTimeout(showLite, window.__ONEFILE ? 15000 : 45000);
  }
  function hide(){
    if (!isOpen) return; isOpen = false;
    clearTimeout(timer); spin(false); held = false; tx = ty = 0;
    layer.classList.remove('on');
    const f = frame; frame = null;
    setTimeout(() => { f && f.remove(); lite.hidden = true; lite.classList.remove('in'); layer.hidden = true; }, 360);   // unmounted: nothing keeps rendering
    startScroll(); back?.focus?.({ preventScroll: true });
  }
  addEventListener('message', e => {
    const m = e.data || {};
    if (!m.holo || !frame || e.source !== frame.contentWindow) return;   // only the card's own frame can talk to this layer
    if (m.holo === 'close') return hide();
    if (!frame || !isOpen || useLite) return;
    // the frame now draws the same loader itself: show it and step aside, with no visible change
    if ((m.holo === 'up' || m.holo === 'progress') && !frame.classList.contains('up') && !handing){
      handing = true; const f = frame;                                      // after the loader's own entrance has settled
      setTimeout(() => { if (frame !== f || useLite) return; f.classList.add('up'); requestAnimationFrame(() => { if (frame === f && !useLite) ld.classList.add('gone'); }); }, Math.max(0, 680 - (performance.now() - openT)));
    }
    if (m.holo === 'progress') progress(Math.max(.02, m.p || 0));
    if (m.holo === 'ready'){ clearTimeout(timer); setTimeout(() => frame && frame.focus(), 400); }
    if (m.holo === 'fail'){ ld.classList.remove('gone'); ld.classList.add('out'); showLite(); }   // the engine could not start at all: the layered card takes over
  });
  // warm the card's images in the background once the page is idle, so opening it is instant
  (window.requestIdleCallback || (f => setTimeout(f, 2500)))(() => { if (useLite) decodeLite(); }, { timeout: 4000 });

  /* the card's motion: it leans toward the pointer, follows a finger, answers the phone's own tilt,
     and keeps a slow sway of its own when nobody is touching it. One loop, only while the card is up. */
  const RX = 11, RY = 14;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let tx = 0, ty = 0, cx = 0, cy = 0, held = false, loop = 0, t0 = 0;
  function step(now){
    const sway = (held || calm.matches) ? 0 : 1;
    const t = (now - t0) / 1000;
    cx += ((tx + sway * Math.sin(t * .62) * .34) - cx) * .12;
    cy += ((ty + sway * Math.sin(t * .47 + 1.1) * .22) - cy) * .12;
    const S = hc.style;
    S.setProperty('--px', cx.toFixed(4)); S.setProperty('--py', cy.toFixed(4));
    S.setProperty('--ry', (cx * RY).toFixed(2) + 'deg'); S.setProperty('--rx', (-cy * RX).toFixed(2) + 'deg');
    S.setProperty('--lift', Math.min(1, Math.hypot(cx, cy) * 1.3).toFixed(3));
    loop = requestAnimationFrame(step);
  }
  const spin = on => { cancelAnimationFrame(loop); loop = 0; if (on){ t0 = performance.now(); loop = requestAnimationFrame(step); } };
  const clamp = v => Math.max(-1, Math.min(1, v));
  lite.addEventListener('pointermove', e => {
    const r = hc.getBoundingClientRect(); if (!r.width) return;
    const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
    if (u < -.4 || u > 1.4 || v < -.35 || v > 1.35){ held = false; tx = ty = 0; return; }
    held = true; hc.classList.add('live'); tx = clamp((u - .5) * 2); ty = clamp((v - .5) * 2);
  }, { passive: true });
  lite.addEventListener('pointerleave', () => { held = false; tx = ty = 0; });
  // a tap flips it; a drag only turns it
  let from = null;
  hc.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; try { hc.setPointerCapture(e.pointerId); } catch (err) {} });
  hc.addEventListener('pointerup', e => {
    if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 9) hc.classList.toggle('flip');
    from = null;
  });
  hc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); hc.classList.toggle('flip'); } });
  // phones that report their own tilt move the card without a finger on it
  addEventListener('deviceorientation', e => {
    if (held || e.gamma == null || !isOpen) return;
    tx = clamp(e.gamma / 28); ty = clamp(((e.beta == null ? 45 : e.beta) - 45) / 30);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) spin(false); else if (isOpen && useLite) spin(true); });
  open.addEventListener('click', e => { e.stopPropagation(); show(); });
  fig.addEventListener('click', e => { if (!e.target.closest('.fig__card')) show(); });
  $('#holoClose').addEventListener('click', hide);
  addEventListener('keydown', e => {
    if (!isOpen) return;
    if (e.key === 'Escape') return hide();
    if (e.key !== 'Tab') return;
    // the card layer covers the page, so Tab stays on the card and its close button
    const f = [...layer.querySelectorAll(FOCUSABLE)].filter(n => n.offsetWidth || n.offsetHeight || n.getClientRects().length);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!layer.contains(document.activeElement)){ e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });
})();

/* ---------- Lenis smooth scroll ---------- */
try {
  if (matchMedia('(hover: none), (pointer: coarse)').matches || root.classList.contains('lite')) throw 0;   // phones and modest devices keep native momentum scrolling
  const { default: Lenis } = await import('lenis');
  lenis = new Lenis({ smoothWheel: true }); window.__lenis = lenis;
  if (!scrollEnabled) lenis.stop();
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
} catch (err) { /* native scrolling as fallback */ }

/* ---------- my story ---------- */

// my story: you scroll the chapters naturally. The dot travels the line in step with the page, the year rolls back as each
// chapter reaches the middle of the screen, and (on larger screens) the clock tunnel behind the year turns with your scroll.
(() => {
  const sec = document.querySelector('.story'); if (!sec) return;
  const line = sec.querySelector('.story__line'), list = sec.querySelector('.story__list');
  const chs = [...list.querySelectorAll('.ch')], N = chs.length;
  const cols = [...sec.querySelectorAll('.dg__c')], when = sec.querySelector('.story__when'), count = sec.querySelector('.story__count');
  const dot = sec.querySelector('.story__dot'), rail = sec.querySelector('.story__rail'), cv = sec.querySelector('.story__bg'), ctx = cv.getContext('2d');
  const root = document.documentElement;
  let shownYear = '', shown = -1;
  const setYear = y => { if (y === shownYear) return; shownYear = y; String(y).split('').forEach((d, k) => cols[k] && cols[k].style.setProperty('--d', d)); };
  const show = i => {
    if (i === shown) return; shown = i;
    chs.forEach((c, k) => c.classList.toggle('on', k === i));
    setYear(chs[i].dataset.y); when.textContent = chs[i].dataset.when; count.textContent = String(i + 1).padStart(2, '0');
    sec.classList.toggle('is-now', i === 0);
    sec.dataset.ch = i;                                     // the backdrop light takes this chapter's colour
  };
  // ---- the tunnel ----
  let W = 0, H = 0, dpr = 1, rgb = '26,24,24';
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const readRgb = () => { rgb = (getComputedStyle(root).getPropertyValue('--fg-rgb') || '26,24,24').trim(); };
  new MutationObserver(readRgb).observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  const RINGS = 16, GAP = 340, FOCAL = 520, R = 620, TICKS = 60;
  const dust = Array.from({ length: 70 }, () => ({ a: Math.random() * Math.PI * 2, r: 120 + Math.random() * 760, z: Math.random() * RINGS * GAP, s: .6 + Math.random() * 1.4 }));
  function tunnel(p, t){
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const mob = W < 768, cx = W * .5, cy = H * .55, k = Math.min(W, H) / 900;
    const camZ = p * (N - 1) * GAP * 1.6 + t * 18;          // scrolling carries you deeper into the past; it drifts a little on its own too
    const spin = -p * Math.PI * 1.5 - t * .02;               // the dials wind backwards
    const len = RINGS * GAP;
    ctx.lineCap = 'round';
    for (let i = 0; i < RINGS; i++){
      let z = ((i * GAP - camZ) % len + len) % len + 60;     // distance in front of the camera, recycled
      const s = FOCAL / z * k, fog = Math.min(1, Math.max(0, (z - 260) / 1100)) * Math.max(0, 1 - z / len);   // fades out as it reaches you, so it never sits over the text
      if (fog <= .01) continue;
      const rr = R * s, rot = spin + i * .21;
      // the ring itself
      ctx.strokeStyle = `rgba(${rgb},${(fog * .12).toFixed(3)})`; ctx.lineWidth = Math.max(.5, 1.2 * s);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      // the clock ticks, long ones on the hours: drawn as two batched paths per dial, not one stroke per tick
      const T = W < 768 ? 36 : TICKS, every = T / 12;
      for (const hour of [false, true]){
        const l = (hour ? 46 : 18) * s;
        ctx.beginPath();
        for (let j = 0; j < T; j++){
          if ((j % every === 0) !== hour) continue;
          const a = rot + j / T * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
          ctx.moveTo(cx + c * (rr - l), cy + d * (rr - l)); ctx.lineTo(cx + c * rr, cy + d * rr);
        }
        ctx.strokeStyle = `rgba(${rgb},${(fog * (hour ? .3 : .14)).toFixed(3)})`; ctx.lineWidth = Math.max(.5, (hour ? 3 : 1.4) * s); ctx.stroke();
      }
      // a single hand on each dial
      const ha = rot * 3 + i;
      ctx.strokeStyle = `rgba(${rgb},${(fog * .16).toFixed(3)})`; ctx.lineWidth = Math.max(.5, 2 * s);
      if (rr < Math.min(W, H) * .45){ ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * rr * .55, cy + Math.sin(ha) * rr * .55); ctx.stroke(); }
    }
    // dust drifting past
    for (const q of dust){
      const z = ((q.z - camZ * 1.1) % len + len) % len + 40, s = FOCAL / z * k, fog = Math.min(1, Math.max(0, (z - 300) / 900)) * Math.max(0, 1 - z / len);
      const a = q.a + spin * .3;
      ctx.fillStyle = `rgba(${rgb},${(fog * .35).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * q.r * s, cy + Math.sin(a) * q.r * s, Math.max(.4, q.s * s * 2.2), 0, Math.PI * 2); ctx.fill();
    }
  }

  // positions along the line, measured once (and again on resize), never during a scroll
  let firstY = 0, lastY = 0, endY = 0;
  const measure = () => {
    const mark = c => line.offsetTop * 0 + list.offsetTop + c.offsetTop + c.firstElementChild.offsetTop + 8;
    firstY = mark(chs[0]); lastY = mark(chs[N - 1]);
    const last = chs[N - 1]; endY = list.offsetTop + last.offsetTop + last.offsetHeight - parseFloat(getComputedStyle(last).paddingBottom);
    for (const el of [rail, sec.querySelector('.story__dtrack'), sec.querySelector('.story__ttrack')]){ el.style.setProperty('--r0', firstY + 'px'); el.style.setProperty('--rh', (endY - firstY) + 'px'); }
    if (innerWidth >= 768) size();
  };
  let raf = 0, p = 0, dotY = null, lastT = 0;
  function update(){
    raf = 0;
    const lr = line.getBoundingClientRect(), mid = innerHeight * .5;
    // the dot sits wherever the middle of the screen falls on the line
    const y = Math.min(lastY, Math.max(firstY, mid - lr.top));
    p = (y - firstY) / Math.max(1, lastY - firstY);
    sec.style.setProperty('--p', p.toFixed(4)); sec.style.setProperty('--warm', p.toFixed(3));
    sec.classList.toggle('at-start', p < .002);                // nothing travelled yet: no tail poking above the line
    let i = 0; for (let k = 0; k < N; k++) if (lr.top + list.offsetTop + chs[k].offsetTop < mid + 40) i = k;
    show(i);
    if (innerWidth >= 768 && !reducedM && !root.classList.contains('lite')) tunnel(p, 0);
  }
  const reducedM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', q, { passive: true });
  addEventListener('resize', () => { measure(); q(); });
  new MutationObserver(() => { readRgb(); q(); }).observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  readRgb(); measure(); show(0); update();
  document.fonts?.ready.then(() => { measure(); q(); });
  addEventListener('load', () => { measure(); q(); });
})();

/* ---------- footer, clock, back to top ---------- */

(() => {
  const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const tick = () => { const d = new Date(), h = d.getHours();
    document.querySelectorAll('[data-ftime]').forEach(e => e.textContent = `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`);
    document.querySelectorAll('[data-fyear]').forEach(e => e.textContent = d.getFullYear()); };
  tick(); setInterval(tick, 20000);
  // size the footer name so it spans the full width with only a sliver of margin
  const fit = () => document.querySelectorAll('.sf').forEach(f => {
    const w = f.querySelector('.sf__word'); if (!w) return;
    const span = [...w.children].find(s => getComputedStyle(s).display !== 'none'); if (!span) return;
    w.style.setProperty('--wf', '100px');
    const k = (f.clientWidth * .955) / span.getBoundingClientRect().width;
    f.style.setProperty('--wf', (100 * k).toFixed(2) + 'px'); w.style.removeProperty('--wf');
  });
  fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);
  // the footer's rounded corners show whatever sits directly above it: find that section's colour and paint it behind them
  const sfw = document.querySelector('.sfw');
  const above = () => {
    if (!sfw) return;
    const solid = e => { const c = getComputedStyle(e).backgroundColor; const m = c.match(/[\d.]+/g); return m && !(m.length > 3 && +m[3] < .05) ? c : ''; };
    let col = '', e = sfw.previousElementSibling;
    while (e){ if (e.getBoundingClientRect().width >= innerWidth * .9){ const c = solid(e); if (c) col = c; } e = e.lastElementChild; }
    const bg = col || solid(document.body) || getComputedStyle(document.documentElement).backgroundColor;
    sfw.style.setProperty('--above', bg);
    // a dark section above: a hairline keeps the footer reading as its own section
    const m = (bg.match(/[\d.]+/g) || [255, 255, 255]).map(Number);
    sfw.classList.toggle('sfw--dark', (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / 255 < .25);
  };
  above(); addEventListener('load', above); addEventListener('resize', above);
  new MutationObserver(above).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
  // floating back-to-top: appears after the first screen, shows scroll progress, flips colour over dark backgrounds
  const tt = document.querySelector('.totop');
  if (tt) {
    const c = tt.querySelector('.ring circle'); tt.style.setProperty('--len', (2 * Math.PI * 24).toFixed(2));
    const lum = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
        const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); if (!m) continue;
        if (m.length > 3 && +m[3] < .5) continue; return (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / 255; }
      const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [255,255,255];
      return (m.length > 3 && +m[3] < .5) ? (document.documentElement.dataset.mode === 'dark' ? 0 : 1) : (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / 255; };
    let raf = 0;
    const upd = () => { raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
      const bot = document.querySelector('.ft__bot');  // the footer has its own 'Back to top', so step aside once it's on screen
      tt.classList.toggle('show', y > innerHeight * .9 && !(bot && bot.getBoundingClientRect().top < innerHeight - 8));
      tt.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
      const r = tt.getBoundingClientRect();
      tt.style.pointerEvents = 'none';
      const under = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      tt.style.pointerEvents = '';
      if (under) tt.dataset.on = lum(under) < .45 ? 'dark' : 'light'; };
    const q = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener('scroll', q, { passive: true }); addEventListener('resize', q);
    new MutationObserver(q).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'class'] });
    upd();
  }
})();

/* ---------- full screen ---------- */

// press F for full screen (again, or Esc, to leave); ignored while typing
(() => {
  const typing = e => { const t = e.target; return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); };
  const toggle = () => {
    const d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.catch?.(() => {});
  };
  addEventListener('keydown', e => {
    if ((e.key !== 'f' && e.key !== 'F') || e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
    e.preventDefault();
    if (window.top !== window) { try { parent.postMessage({ wall: 'fullscreen' }, location.origin === 'null' ? '*' : location.origin); } catch (_) {} return; }
    toggle();
  });
  if (window.top === window) addEventListener('message', e => {
    // only one of this page's own frames can ask for full screen
    if (!e.data || e.data.wall !== 'fullscreen' || ![...document.querySelectorAll('iframe')].some(f => f.contentWindow === e.source)) return;
    toggle();
  });
})();

}
