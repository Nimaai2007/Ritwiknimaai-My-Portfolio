/* ════════════════════════════════════════════════════════════
   DESIGN BY RITWIK NIMAAI — INTERACTIONS
   Powered by GSAP + ScrollTrigger (+ ScrollToPlugin).

   Structure
   ─────────
   1. Plain-JS helpers that must work even if the CDN is blocked
      (mobile nav, FAQ accordion, Extended Builds panel).
   2. gsap.matchMedia() contexts:
        • motion  (prefers-reduced-motion: no-preference)
            preloader → hero master timeline, ScrollTrigger reveals,
            auto-hiding nav
        • desktop (no-preference + >768px + hover + fine pointer)
            trailing cursor, magnetic buttons, pointer + scroll
            parallax, project-card hover, portrait tilt
        • reduce  (prefers-reduced-motion: reduce)
            everything visible immediately, no motion
   3. Hero particle canvas (untouched logic, pauses off-screen).

   Rules of thumb used throughout
   ──────────────────────────────
   • Only transform / opacity are animated (compositor friendly).
   • Pointer-driven motion uses gsap.quickTo (no per-event tween
     allocation, no custom rAF loops).
   • Hidden "start" states are applied by GSAP, never by CSS, so a
     failed CDN load can never leave content invisible.
   • Elements are hidden with opacity (not visibility) so keyboard
     users can still tab to content that has not been revealed yet.
   ════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  /* Module state — kept outside the matchMedia callbacks so that a
     context re-running (e.g. user toggles reduced motion) never replays
     the preloader. */
  let mm = null;
  let introBuilt = false;
  let introDone = false;
  let refreshTimer = 0;

  /* clamp() keeps triggers near the very top / bottom of the page reachable
     (e.g. the footer can never reach "top 85%" of the viewport). */
  const at = (pos) => `clamp(${pos})`;

  /* Debounced ScrollTrigger.refresh() for layout changes (accordions etc.) */
  function refreshSoon() {
    if (!hasGSAP) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 40);
  }

  /* ══════════════════════════════════════════
     1 ▸ PLAIN-JS FEATURES (work without GSAP)
  ══════════════════════════════════════════ */

  /* ── Mobile navigation ───────────────────── */
  function initMobileNav() {
    const toggle = $('.nav-toggle');
    const menu = $('#nav-menu');
    if (!toggle || !menu) return;

    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      menu.classList.remove('nav-menu-open');
    };

    const openMenu = () => {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      menu.classList.add('nav-menu-open');

      if (hasGSAP && !reduceQuery.matches) {
        gsap.fromTo(menu,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', overwrite: true, clearProps: 'opacity,transform' });
        gsap.fromTo(Array.from(menu.children),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06, delay: 0.05, overwrite: true, clearProps: 'opacity,transform' });
      }
    };

    toggle.addEventListener('click', () => {
      toggle.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (toggle.getAttribute('aria-expanded') === 'true' &&
        !menu.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    $$('a', menu).forEach((link) => link.addEventListener('click', closeMenu));
  }

  /* ── Height tween used by both accordions ── */
  function animateHeight(el, open, onDone) {
    if (hasGSAP) {
      const duration = reduceQuery.matches ? 0 : (open ? 0.7 : 0.5);
      gsap.to(el, {
        height: open ? 'auto' : 0,
        duration,
        ease: open ? 'expo.out' : 'power3.inOut',
        overwrite: true,
        onComplete: () => { if (onDone) onDone(); refreshSoon(); }
      });
    } else {
      el.style.height = open ? 'auto' : '0px';
      if (onDone) onDone();
    }
  }

  /* ── FAQ accordion (one open at a time) ──── */
  function initFAQ() {
    const items = $$('.faq-item');
    if (!items.length) return;

    const setOpen = (item, open) => {
      const btn = $('.faq-question', item);
      const answer = $('.faq-answer', item);
      const icon = $('.faq-toggle', item);
      if (!btn || !answer) return;

      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      answer.setAttribute('aria-hidden', String(!open));
      animateHeight(answer, open);

      if (icon) {
        if (hasGSAP) {
          gsap.to(icon, { rotation: open ? 45 : 0, duration: reduceQuery.matches ? 0 : 0.5, ease: 'power3.out', overwrite: true });
        } else {
          icon.style.transform = open ? 'rotate(45deg)' : '';
        }
      }
    };

    items.forEach((item) => {
      const btn = $('.faq-question', item);
      if (!btn) return;
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');
        items.forEach((other) => { if (other !== item && other.classList.contains('is-open')) setOpen(other, false); });
        setOpen(item, !wasOpen);
      });
    });
  }

  /* ── Extended Builds panel ───────────────── */
  function initExtendedBuilds() {
    const toggle = $('.proj-toggle');
    if (!toggle) return;
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!panel) return;

    const chevron = $('.proj-toggle-icon svg', toggle);
    const items = $$('.proj-extra-item', panel);

    toggle.addEventListener('click', () => {
      const expand = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(expand));
      panel.setAttribute('aria-hidden', String(!expand));
      panel.inert = !expand;

      if (!hasGSAP) {
        panel.hidden = !expand;
        panel.style.height = expand ? 'auto' : '0px';
        panel.style.opacity = expand ? '1' : '0';
        return;
      }

      const instant = reduceQuery.matches;

      if (chevron) {
        gsap.to(chevron, { rotation: expand ? 180 : 0, duration: instant ? 0 : 0.5, ease: 'power3.out', overwrite: true });
      }

      if (expand) {
        panel.hidden = false;
        panel.style.overflow = 'hidden';
        gsap.fromTo(panel,
          { height: 0, opacity: 0 },
          {
            height: 'auto', opacity: 1, duration: instant ? 0 : 0.8, ease: 'expo.out', overwrite: true,
            onComplete: () => { panel.style.overflow = 'visible'; refreshSoon(); }
          });
        if (!instant) {
          gsap.fromTo(items,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, delay: 0.12, overwrite: true, clearProps: 'opacity,transform' });
        }
      } else {
        panel.style.overflow = 'hidden';
        gsap.to(panel, {
          height: 0, opacity: 0, duration: instant ? 0 : 0.6, ease: 'power3.inOut', overwrite: true,
          onComplete: () => { panel.hidden = true; refreshSoon(); }
        });
      }
    });
  }

  /* ══════════════════════════════════════════
     2 ▸ GSAP FEATURES
  ══════════════════════════════════════════ */

  /* ── Scroll progress bar (ScrollTrigger scrub) ─ */
  function initProgressBar() {
    const bar = $('.scroll-progress-bar');
    if (!bar) return;
    gsap.fromTo(bar, { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: doc,
        start: 0,
        end: 'max',
        scrub: reduceQuery.matches ? true : 0.3
      }
    });
  }

  /* ── Smooth anchor scrolling (ScrollToPlugin) ─ */
  function initAnchorScroll() {
    if (!window.ScrollToPlugin) return; // falls back to native jump scrolling

    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        let target = null;
        if (href !== '#') {
          try { target = document.querySelector(href); } catch (err) { target = null; }
          if (!target) return;
        }
        e.preventDefault();

        const distance = target
          ? Math.abs(target.getBoundingClientRect().top)
          : window.scrollY;

        gsap.to(window, {
          scrollTo: { y: target || 0, autoKill: true },
          duration: reduceQuery.matches ? 0 : gsap.utils.clamp(0.6, 0.9, distance / 3000),
          ease: 'power3.inOut',
          overwrite: true,
          onComplete: () => {
            if (!target) return;
            try { history.pushState(null, '', href); } catch (err) { /* file:// etc. */ }
            if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT)$/.test(target.tagName)) {
              target.setAttribute('tabindex', '-1');
            }
            target.focus({ preventScroll: true });
          }
        });
      });
    });
  }

  /* ──────────────────────────────────────────
     CONTEXT A ▸ MOTION  (entrance + scroll reveals)
  ────────────────────────────────────────── */

  /* Preloader → hero master timeline */
  function buildIntro() {
    const nav = $('nav');
    const preloader = $('#preloader');
    const preText = $('.pre-text');
    const counterEl = $('.pre-counter');

    const navItems = $$('.nav-brand, .nav-toggle, .nav-links li', nav || document);
    const photo = $('.hero-photo-wrap img');
    const words = $$('.hero-word');
    const circles = $$('.hero .arc-svg circle');
    const dots = $$('.hero .arc-dot');
    const subtitle = $$('.hero-label p');
    const cta = $$('.hire-btn');
    const canvas = $('.hero-particles');

    const skip = !preloader || doc.classList.contains('skip-preloader') || introBuilt;
    introBuilt = true;
    introDone = false;
    try { sessionStorage.setItem('preloaderShown', '1'); } catch (e) { /* ignore */ }

    const master = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => { introDone = true; }
    });

    /* — Preloader — */
    if (skip) {
      if (preloader) gsap.set(preloader, { display: 'none' });
      master.addLabel('hero', 0.1);
    } else {
      const counter = { value: 0 };
      master
        .fromTo(preText, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6 }, 0.1)
        .to(counter, {
          value: 100, duration: 0.9, ease: 'power2.inOut',
          onUpdate: () => { if (counterEl) counterEl.textContent = Math.round(counter.value) + '%'; }
        }, 0)
        .to(preloader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=0.15')
        .set(preloader, { display: 'none' })
        .addLabel('hero', '-=0.55'); // hero starts while the curtain is still lifting
    }

    /* — Hero — (every .from() applies its hidden state immediately) */
    master
      .from(nav, { yPercent: -100, opacity: 0, duration: 0.8, ease: 'expo.out' }, 'hero')
      .from(navItems, { y: -16, opacity: 0, duration: 0.6, stagger: 0.07 }, 'hero+=0.2')
      .from(canvas, { opacity: 0, duration: 0.9 }, 'hero')
      .fromTo(photo,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out', clearProps: 'clipPath' },
        'hero+=0.05')
      .from(words, { yPercent: 115, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 'hero+=0.15')
      .from(circles, {
        strokeDashoffset: (i, el) => el.getTotalLength(),
        duration: 0.9, ease: 'expo.out', stagger: 0.12
      }, 'hero+=0.1')
      .from(dots, { scale: 0, opacity: 0, duration: 0.5, ease: 'back.out(2)' }, 'hero+=0.7')
      .from(subtitle, { y: 18, opacity: 0, duration: 0.7, stagger: 0.12 }, 'hero+=0.45')
      .from(cta, { scale: 0.6, opacity: 0, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.1 }, 'hero+=0.6');

    return master;
  }

  /* Nav hides on scroll-down, returns on scroll-up (ScrollTrigger direction) */
  function buildNavAutoHide() {
    const nav = $('nav');
    if (!nav) return;
    let hidden = false;

    const setHidden = (next) => {
      if (next === hidden) return;
      hidden = next;
      gsap.to(nav, { yPercent: next ? -100 : 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    };

    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (!introDone) return;
        const y = self.scroll();
        if (y <= 12) return setHidden(false);
        // Keep the nav visible while it is being used
        if (nav.contains(document.activeElement) || $('.nav-links.nav-menu-open')) return setHidden(false);
        setHidden(self.direction === 1);
      }
    });
  }

  /* ── Bidirectional reveal engine ──────────────────────────────
     Every animated element has three poses:
        below  (before it arrives)  →  shown  →  above (after it was scrolled past)
     ScrollTrigger callbacks move it between poses in whichever direction the
     user scrolls, so every entrance AND exit replays on each pass — scroll down
     and things slide up and out, scroll back and they come in from above.
     Rules: only transform/opacity; exits are quicker than entrances; the `end`
     of a trigger is never clamped (a clamped end near the page bottom would fire
     "leave" the moment you reach the footer). */
  const EXIT = { duration: 0.5, ease: 'power2.in' };

  /* Staggered tweens, one per element. Each element remembers its current tween
     and kills it before a new one starts, so a stagger-delayed older tween can
     never start late and overrule a newer pose after a fast scroll. */
  const current = new WeakMap();
  function to(targets, vars) {
    const els = gsap.utils.toArray(targets);
    const { stagger = 0, ...rest } = vars;
    const each = typeof stagger === 'number' ? stagger : (stagger.each || 0);
    const fromEnd = typeof stagger === 'object' && stagger.from === 'end';
    return els.map((el, i) => {
      const prev = current.get(el);
      if (prev) prev.kill();
      const tw = gsap.to(el, { ...rest, delay: (fromEnd ? els.length - 1 - i : i) * each });
      current.set(el, tw);
      return tw;
    });
  }

  function poses(cfg) {
    const { dist = 40, dur = 0.8, stagger = 0.1, exitStagger = 0.04 } = cfg;
    return {
      hidden: { opacity: 0, y: dist },
      show: (t) => to(t, { opacity: 1, y: 0, duration: dur, ease: 'power3.out', stagger }),
      out: (t) => to(t, { opacity: 0, y: -dist * 0.75, ...EXIT, stagger: exitStagger }),
      back: (t) => to(t, { opacity: 0, y: dist, ...EXIT, stagger: { each: exitStagger, from: 'end' } })
    };
  }

  /* One element / group tied to one trigger */
  function bidi(targets, trigger, cfg = {}) {
    const els = gsap.utils.toArray(targets);
    if (!els.length) return;
    const p = poses(cfg);
    gsap.set(els, p.hidden);
    ScrollTrigger.create({
      trigger,
      start: at(cfg.start || 'top 88%'),
      end: cfg.end || 'bottom 14%',
      onEnter: () => p.show(els),
      onEnterBack: () => p.show(els),
      onLeave: () => p.out(els),
      onLeaveBack: () => p.back(els)
    });
  }

  /* Many elements, each with its own trigger. Events are queued for a moment so
     elements crossing together are staggered, and only each element's LATEST
     state is applied (ScrollTrigger.batch keeps separate enter/leave queues, which
     can replay out of order after a fast scroll jump). */
  function bidiBatch(targets, cfg = {}) {
    const els = gsap.utils.toArray(targets);
    if (!els.length) return;
    const p = poses(cfg);
    const pending = new Map();
    let timer = null;
    const flush = () => {
      timer = null;
      const groups = { show: [], out: [], back: [] };
      els.forEach((el) => { if (pending.has(el)) groups[pending.get(el)].push(el); });
      pending.clear();
      Object.keys(groups).forEach((k) => { if (groups[k].length) p[k](groups[k]); });
    };
    const queue = (el, state) => {
      pending.set(el, state);
      if (!timer) timer = gsap.delayedCall(0.06, flush);
    };
    gsap.set(els, p.hidden);
    els.forEach((el) => ScrollTrigger.create({
      trigger: el,
      start: at(cfg.start || 'top 88%'),
      end: cfg.end || 'bottom 14%',
      onEnter: () => queue(el, 'show'),
      onEnterBack: () => queue(el, 'show'),
      onLeave: () => queue(el, 'out'),
      onLeaveBack: () => queue(el, 'back')
    }));
  }

  /* A paused timeline that plays on entering and rewinds (faster) on leaving */
  function toggleTimeline(tl, trigger, cfg = {}) {
    const speed = cfg.outSpeed || 2;
    const out = () => { if (cfg.onOut) cfg.onOut(); tl.timeScale(speed).reverse(); };
    const into = () => tl.timeScale(1).play();
    ScrollTrigger.create({
      trigger,
      start: at(cfg.start || 'top 85%'),
      end: cfg.end || 'bottom 12%',
      onEnter: into, onEnterBack: into, onLeave: out, onLeaveBack: out
    });
  }

  /* Characters slide up inside the heading mask (like the hero name) and
     slide out the top / back down the bottom on exit. */
  function bidiChars(heading, chars) {
    const each = charStagger(chars);
    gsap.set(chars, { yPercent: 125 });
    const go = (y, vars) => to(chars, { yPercent: y, ...vars });
    const enter = () => go(0, { duration: 0.9, ease: 'expo.out', stagger: each });
    ScrollTrigger.create({
      trigger: heading,
      start: at('top 85%'),
      end: 'bottom 15%',
      onEnter: enter,
      onEnterBack: enter,
      onLeave: () => go(-125, { duration: 0.55, ease: 'power3.in', stagger: each * 0.5 }),
      onLeaveBack: () => go(125, { duration: 0.55, ease: 'power3.in', stagger: { each: each * 0.5, from: 'end' } })
    });
  }

  /* Split each line of a heading into words → characters.
     Words stay inline-block + nowrap so line wrapping is unchanged; the
     heading gets an aria-label and the visual copy is hidden from screen
     readers so it is still announced as normal text. Idempotent. */
  function splitHeading(heading) {
    if (!heading.dataset.split) {
      if (!heading.hasAttribute('aria-label')) {
        heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
      }
      $$('.mask', heading).forEach((mask) => {
        mask.setAttribute('aria-hidden', 'true');
        const inner = $('.mask-inner', mask);
        if (!inner) return;
        const words = inner.textContent.trim().split(/\s+/);
        inner.dataset.text = words.join(' ');
        inner.textContent = '';
        words.forEach((word, i) => {
          const w = document.createElement('span');
          w.className = 'split-word';
          Array.from(word).forEach((ch) => {
            const c = document.createElement('span');
            c.className = 'split-char';
            c.textContent = ch;
            w.appendChild(c);
          });
          inner.appendChild(w);
          if (i < words.length - 1) inner.appendChild(document.createTextNode(' '));
        });
      });
      heading.dataset.split = '1';
      fixKerning(heading);
      // Web fonts change glyph metrics when they arrive — measure again then
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fixKerning(heading));
    }
    return $$('.split-char', heading);
  }

  /* Separate inline-block characters lose font kerning ("Yo", "AV" …), which
     would make the heading wider than the original. Measure each glyph's
     natural advance in an unsplit hidden copy and give the split character the
     difference as a margin (in em, so it scales with the fluid font size). */
  function fixKerning(heading) {
    $$('.mask-inner', heading).forEach((inner) => {
      const text = inner.dataset.text;
      if (!text) return;
      const chars = $$('.split-char', inner);
      const fontSize = parseFloat(getComputedStyle(inner).fontSize);
      if (!chars.length || !fontSize) return;

      const probe = document.createElement('span');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none';
      probe.textContent = text;
      inner.appendChild(probe);

      const node = probe.firstChild;
      let ci = 0;
      for (let i = 0; i < text.length && ci < chars.length; i += 1) {
        if (/\s/.test(text[i])) continue;
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const natural = range.getBoundingClientRect().width;
        const el = chars[ci];
        ci += 1;
        el.style.marginRight = '0';
        const split = el.getBoundingClientRect().width;
        const diff = natural - split;
        el.style.marginRight = Math.abs(diff) > 0.01 ? (diff / fontSize).toFixed(4) + 'em' : '';
      }
      probe.remove();
    });
  }

  /* Per-character delay: ~0.05s for short words, capped so long lines
     still finish their stagger within ~0.7s. */
  const charStagger = (chars) => Math.min(0.05, 0.7 / Math.max(chars.length, 1));

  /* Doodle arrow (About): strokes are drawn on one after another like a pen,
     then the whole drawing "boils" — a tiny stepped jitter every ~0.2s, the
     classic hand-drawn-animation look. The boil only runs while on screen. */
  function buildDoodleArrow() {
    const arrow = $('.about-arrow-wrap');
    if (!arrow) return;
    const group = $('.doodle-arrow', arrow);
    const shaft = $$('.doodle-shaft', arrow);
    const heads = $$('.doodle-head', arrow);
    const sparks = $$('.doodle-spark', arrow);
    if (!group || !shaft.length) return;

    // dasharray "1 2" + offset just past 1 = fully undrawn with no stray round-cap dot
    gsap.set([...shaft, ...heads, ...sparks], { strokeDasharray: '1 2', strokeDashoffset: 1.03 });

    const poses = [
      { rotation: -1.4, x: -1, y: 1 },
      { rotation: 1.1, x: 1.2, y: -0.8 },
      { rotation: -0.5, x: 0, y: 1.6 },
      { rotation: 0.9, x: -1.3, y: -0.7 }
    ];
    const step = 0.2;
    const boil = gsap.timeline({ repeat: -1, paused: true });
    poses.forEach((pose, i) => boil.set(group, pose, i * step));
    boil.to({}, { duration: step }, (poses.length - 1) * step); // pad the last pose to a full step

    const draw = gsap.timeline({
      paused: true,
      onComplete: () => {
        arrow.dataset.drawn = '1';
        if (ScrollTrigger.isInViewport(arrow)) boil.play();
      }
    })
      .from(arrow, { opacity: 0, duration: 0.5, ease: 'power3.out' }, 0)  // resolves to the CSS opacity (.35)
      .to(shaft, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0.05)
      .to(heads[0], { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, 0.8)
      .to(heads[1], { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, 1.15)
      .to(sparks, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out', stagger: 0.1 }, 1.5);

    // Drawn on entering; un-drawn (pen runs backwards) when scrolled past
    toggleTimeline(draw, arrow, {
      start: 'top 85%', end: 'bottom 15%', outSpeed: 2.2,
      onOut: () => { delete arrow.dataset.drawn; boil.pause(); }
    });

    ScrollTrigger.create({
      trigger: arrow,
      onToggle: (self) => { if (arrow.dataset.drawn && self.isActive) boil.play(); else boil.pause(); }
    });
  }

    function buildScrollReveals() {
    /* Section headings — characters slide up inside the mask like the hero name,
       and out through the top when scrolled past. */
    ['.about-heading', '.proj-heading', '.skills-heading', '.contact-heading'].forEach((sel) => {
      const heading = $(sel);
      if (heading) bidiChars(heading, splitHeading(heading));
    });

    /* Eyebrow labels */
    bidiBatch($$('.reveal'), { dist: 24, dur: 0.7, start: 'top 92%' });

    /* — About — */
    buildDoodleArrow();
    const aboutCopy = $('.about-copy');
    if (aboutCopy) bidi($$('p', aboutCopy), aboutCopy, { dist: 30, stagger: 0.15, start: 'top 85%' });

    /* — Projects — */
    bidiBatch($$('.proj-item'), { dist: 40, dur: 0.9, start: 'top 90%' });

    /* — Skills — */
    $$('.skill-bar').forEach((bar) => {
      const fill = $('.skill-bar-track span', bar);
      const pct = $('.skill-bar-meta span:last-child', bar);
      const target = pct ? parseInt(pct.textContent, 10) : NaN;
      const counter = { value: 0 };

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      tl.from(bar, { opacity: 0, y: 24, duration: 0.7 }, 0)
        .from(fill, { scaleX: 0, transformOrigin: 'left center', duration: 0.9, ease: 'expo.out' }, 0.15);
      if (!Number.isNaN(target)) {
        tl.fromTo(counter, { value: 0 }, {
          value: target, duration: 0.9, ease: 'expo.out',
          onUpdate: () => { pct.textContent = Math.round(counter.value) + '%'; }
        }, 0.15);
      }
      toggleTimeline(tl, bar, { start: 'top 92%', end: 'bottom 10%' }); // bars refill every pass
    });

    const portrait = $('.skills-portrait');
    if (portrait) bidi(portrait, portrait, { dist: 60, dur: 0.9, start: 'top 88%' });

    bidiBatch($$('.rule-item'), { dist: 20, dur: 0.7, start: 'top 92%' });

    /* — Contact — */
    bidiBatch($$('.faq-item'), { dist: 24, dur: 0.7, stagger: 0.09, start: 'top 92%' });

    const cta = $('.contact-cta');
    if (cta) {
      const ctaChars = splitHeading($('.cta-headline', cta));
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.from($('.cta-rule', cta), { scaleX: 0, transformOrigin: 'left center', duration: 0.9 }, 0)
        .from(ctaChars, { yPercent: 125, duration: 0.9, stagger: charStagger(ctaChars) }, 0.1)
        .from($$('.cta-btn', cta), { scale: 0.6, opacity: 0, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.1 }, 0.5);
      toggleTimeline(tl, cta, { start: 'top 80%', end: 'bottom 5%' });
    }

    // Opacity only: translating the last element on the page would stretch the
    // scrollable height while it animates and throw off ScrollTrigger's "max".
    const footer = $('.site-footer');
    if (footer) bidi(footer, footer, { dist: 0, dur: 0.7, start: 'top 100%' });
  }

  /* Hero exit: the intro text drifts up and fades as you leave (scrubbed, so it
     also reverses smoothly), and the name's words slide out of their mask on
     the way out and rise again each time you scroll back to the top. */
  function buildHeroExit() {
    const hero = $('.hero');
    if (!hero) return;

    const label = $('.hero-label');
    if (label) {
      gsap.to(label, {
        opacity: 0, y: -60, ease: 'none',
        scrollTrigger: { trigger: doc, start: 0, end: () => hero.offsetHeight * 0.5, scrub: true }
      });
    }

    const words = $$('.hero-word');
    if (words.length) {
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom 25%',
        onLeave: () => { if (introDone) to(words, { yPercent: -115, duration: 0.5, ease: 'power3.in', stagger: 0.04 }); },
        onEnterBack: () => { if (introDone) to(words, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }); }
      });
    }
  }

    function motionSetup() {
    buildIntro();
    buildScrollReveals();
    buildHeroExit();
    buildNavAutoHide();
  }

  /* ──────────────────────────────────────────
     CONTEXT C ▸ REDUCED MOTION
  ────────────────────────────────────────── */
  function reducedSetup() {
    const preloader = $('#preloader');
    if (preloader) gsap.set(preloader, { display: 'none' });
    introDone = true;
  }

  /* ──────────────────────────────────────────
     CONTEXT B ▸ DESKTOP  (hover + fine pointer + >768px)
  ────────────────────────────────────────── */

  /* Trailing dot + ring cursor. Dot follows instantly (quickSetter);
     ring trails (quickTo). The ring expands and swaps blend mode on
     interactive elements and project cards. */
  function initCursor(on) {
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    const label = document.createElement('span');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    label.className = 'cursor-ring-label';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    ring.appendChild(label);
    document.body.append(dot, ring);
    document.body.classList.add('has-custom-cursor');

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
    gsap.set(ring, { backgroundColor: 'rgba(255,255,255,0)' });
    gsap.set(label, { opacity: 0 });

    const setDotX = gsap.quickSetter(dot, 'x', 'px');
    const setDotY = gsap.quickSetter(dot, 'y', 'px');
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' });

    let visible = false;
    on(window, 'mousemove', (e) => {
      if (!visible) {
        visible = true;
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
        gsap.to([dot, ring], { opacity: 1, duration: 0.4 });
      }
      setDotX(e.clientX);
      setDotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    }, { passive: true });

    on(doc, 'mouseleave', () => gsap.to([dot, ring], { opacity: 0, duration: 0.3 }));
    on(doc, 'mouseenter', () => { if (visible) gsap.to([dot, ring], { opacity: 1, duration: 0.3 }); });

    const CARD_SCALE = 2.6;
    let current = '';

    function setState(kind, text) {
      const key = kind + '|' + (text || '');
      if (key === current) return;
      current = key;

      if (kind === 'card') {
        // Dark disc with a label — normal blend so the label stays readable
        ring.style.mixBlendMode = 'normal';
        label.textContent = text;
        gsap.to(ring, { scale: CARD_SCALE, backgroundColor: 'rgba(10,10,10,1)', borderColor: 'rgba(240,235,224,0)', duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
        gsap.to(label, { opacity: 1, scale: 1 / CARD_SCALE, duration: 0.4, ease: 'expo.out', overwrite: 'auto' });
        gsap.to(dot, { scale: 0, duration: 0.3, overwrite: 'auto' });
      } else if (kind === 'link') {
        // Inverting lens
        ring.style.mixBlendMode = 'exclusion';
        gsap.to(ring, { scale: 1.7, backgroundColor: 'rgba(255,255,255,1)', borderColor: 'rgba(255,255,255,0)', duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
        gsap.to(label, { opacity: 0, scale: 1, duration: 0.2, overwrite: 'auto' });
        gsap.to(dot, { scale: 0, duration: 0.3, overwrite: 'auto' });
      } else {
        ring.style.mixBlendMode = 'difference';
        gsap.to(ring, { scale: 1, backgroundColor: 'rgba(255,255,255,0)', borderColor: 'rgba(255,255,255,1)', duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
        gsap.to(label, { opacity: 0, scale: 1, duration: 0.2, overwrite: 'auto' });
        gsap.to(dot, { scale: 1, duration: 0.3, overwrite: 'auto' });
      }
    }

    let lastTarget = null;
    function evaluate(target) {
      lastTarget = target;
      const el = target && target.closest ? target.closest('a, button, [role="button"]') : null;
      if (!el) return setState('default');
      if (el.classList.contains('proj-link')) {
        const isToggle = el.classList.contains('proj-toggle');
        const open = el.getAttribute('aria-expanded') === 'true';
        return setState('card', isToggle ? (open ? 'Close' : 'Open') : 'View');
      }
      setState('link');
    }

    on(document, 'mouseover', (e) => evaluate(e.target), { passive: true });
    on(document, 'click', () => { setTimeout(() => evaluate(lastTarget), 0); });

    return [dot, ring];
  }

  /* Magnetic pull for primary buttons + social links */
  function initMagnetic(on) {
    $$('.hire-btn, .cta-btn, .site-footer a').forEach((el) => {
      const strength = el.classList.contains('icon-only') ? 0.45 : 0.3;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      let cx = 0;
      let cy = 0;

      on(el, 'mouseenter', () => {
        // Centre of the element *without* the current pull, so it never chases itself
        const r = el.getBoundingClientRect();
        cx = r.left + r.width / 2 - gsap.getProperty(el, 'x');
        cy = r.top + r.height / 2 - gsap.getProperty(el, 'y');
      });
      on(el, 'mousemove', (e) => {
        xTo((e.clientX - cx) * strength);
        yTo((e.clientY - cy) * strength);
      }, { passive: true });
      on(el, 'mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* Hero: arcs + portrait drift with the pointer */
  function initHeroPointerParallax(on) {
    const hero = $('.hero');
    if (!hero) return;

    const layers = [
      [$('.arc-1'), 18, 14],
      [$('.arc-2'), -22, -16],
      [$('.hero-photo-wrap'), 10, 8]
    ].filter((l) => l[0]).map(([el, mx, my]) => ({
      mx, my,
      xTo: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
      yTo: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' })
    }));

    on(hero, 'mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      layers.forEach((l) => { l.xTo(nx * l.mx); l.yTo(ny * l.my); });
    }, { passive: true });
    on(hero, 'mouseleave', () => layers.forEach((l) => { l.xTo(0); l.yTo(0); }));
  }

  /* Hero: depth as the section scrolls away (scrubbed) */
  function initHeroScrollParallax() {
    const hero = $('.hero');
    if (!hero) return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
    tl.to($('.hero-photo-wrap picture'), { yPercent: 8 }, 0)
      .to($('.hero-name-track'), { yPercent: -35 }, 0)
      .to($('.arc-1'), { yPercent: 25 }, 0)
      .to($('.arc-2'), { yPercent: -30 }, 0);
  }

  /* Project rows: numerals drift against the scroll for depth.
     Any <img> added inside a project row later gets a classic
     scale + translate parallax automatically. */
  function initProjectParallax() {
    $$('.proj-link').forEach((row) => {
      const trigger = { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true };
      const num = $('.proj-num', row);
      if (num) gsap.fromTo(num, { y: 18 }, { y: -18, ease: 'none', scrollTrigger: trigger });
      $$('img', row).forEach((img) => {
        gsap.fromTo(img, { yPercent: -8, scale: 1.14 }, { yPercent: 8, ease: 'none', scrollTrigger: trigger });
      });
    });

    // Skills portrait: the photo slides inside its frame
    const portrait = $('.skills-portrait');
    const img = portrait && $('.skills-portrait-frame img', portrait);
    if (img) {
      gsap.fromTo(img, { yPercent: 0 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: portrait, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
  }

  /* Project cards: scale + overlay sweep + content shift, plus a light tilt */
  function initProjectHover(on) {
    $$('.proj-link').forEach((card) => {
      const num = $('.proj-num', card);
      const body = $('.proj-body', card);
      const copy = $$('.proj-desc, .proj-stack', card);
      const arrow = $('.proj-arrow', card);

      // The overlay is the ::before gradient, driven through CSS variables
      gsap.set(card, { '--ov': 0, '--ovs': 0.85, transformPerspective: 900 });

      const hover = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: 'power3.out' } });
      hover
        .to(card, { '--ov': 1, '--ovs': 1, scale: 1.012, backgroundColor: 'rgba(10,10,10,0.04)' }, 0)
        .to(body, { x: 14 }, 0)
        .to(num, { scale: 1.18, color: 'rgba(10,10,10,0.4)', transformOrigin: '0% 50%' }, 0)
        .to(copy, { opacity: 1, y: 0, stagger: 0.05 }, 0.05)
        .to(arrow, { x: 4, y: -4, borderColor: 'rgba(10,10,10,1)', duration: 0.5, ease: 'back.out(2)' }, 0);

      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });

      on(card, 'mouseenter', () => hover.play());
      on(card, 'mouseleave', () => { hover.reverse(); rx(0); ry(0); });
      on(card, 'focusin', () => hover.play());
      on(card, 'focusout', () => hover.reverse());
      on(card, 'mousemove', (e) => {
        const r = card.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 5);
        rx(((e.clientY - r.top) / r.height - 0.5) * -4);
      }, { passive: true });
    });
  }

  /* Skills portrait: 3D tilt + image zoom */
  function initPortraitHover(on) {
    const frame = $('.skills-portrait-frame');
    if (!frame) return;
    const img = $('img', frame);
    gsap.set(frame, { transformPerspective: 900 });
    const rx = gsap.quickTo(frame, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(frame, 'rotationY', { duration: 0.6, ease: 'power3.out' });

    on(frame, 'mouseenter', () => gsap.to(img, { scale: 1.06, duration: 0.8, ease: 'expo.out', overwrite: 'auto' }));
    on(frame, 'mouseleave', () => { gsap.to(img, { scale: 1, duration: 0.8, ease: 'expo.out', overwrite: 'auto' }); rx(0); ry(0); });
    on(frame, 'mousemove', (e) => {
      const r = frame.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 7);
      rx(((e.clientY - r.top) / r.height - 0.5) * -6);
    }, { passive: true });
  }

  /* About arrow nudge */
  function initArrowHover(on) {
    const arrow = $('.about-arrow-wrap');
    if (!arrow) return;
    on(arrow, 'mouseenter', () => {
      gsap.to(arrow, { x: 6, y: -6, duration: 0.6, ease: 'back.out(2)', overwrite: 'auto' });
      // Re-draw the doodle on hover (only once the intro draw has finished)
      if (arrow.dataset.drawn) {
        gsap.fromTo($$('.doodle-shaft, .doodle-head, .doodle-spark', arrow),
          { strokeDashoffset: 1.03 },
          { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut', stagger: 0.08, overwrite: 'auto' });
      }
    });
    on(arrow, 'mouseleave', () => gsap.to(arrow, { x: 0, y: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }));
  }

  function desktopSetup() {
    const cleanups = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      cleanups.push(() => target.removeEventListener(type, fn, opts));
    };

    const cursorNodes = initCursor(on);
    initMagnetic(on);
    initHeroPointerParallax(on);
    initHeroScrollParallax();
    initProjectParallax();
    initProjectHover(on);
    initPortraitHover(on);
    initArrowHover(on);

    // Runs when the query stops matching (e.g. window dragged to a phone-size width)
    return () => {
      cleanups.forEach((fn) => fn());
      cursorNodes.forEach((n) => n.remove());
      document.body.classList.remove('has-custom-cursor');
    };
  }

  /* ══════════════════════════════════════════
     3 ▸ HERO PARTICLES  (canvas; pauses off-screen / hidden tab)
  ══════════════════════════════════════════ */
  function initHeroParticles() {
    if (reduceQuery.matches) return;
    const canvas = $('.hero-particles');
    if (!canvas) return;
    const context = canvas.getContext('2d');
    const hero = canvas.closest('.hero');
    let particles = [];
    const pointer = { x: -1000, y: -1000 };
    const density = 0.000045;
    let rafId = null;
    let running = false;
    let heroVisible = true;

    function resize() {
      const bounds = hero.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = bounds.width * ratio;
      canvas.height = bounds.height * ratio;
      canvas.style.width = bounds.width + 'px';
      canvas.style.height = bounds.height + 'px';
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(72, Math.max(24, Math.floor(bounds.width * bounds.height * density)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * bounds.width,
        y: Math.random() * bounds.height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18
      }));
    }

    function draw() {
      const width = hero.clientWidth;
      const height = hero.clientHeight;
      context.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 130) {
          p.vx += dx / Math.max(distance, 1) * 0.012;
          p.vy += dy / Math.max(distance, 1) * 0.012;
        }
        p.x = (p.x + p.vx + width) % width;
        p.y = (p.y + p.vy + height) % height;
        context.fillStyle = 'rgba(10, 10, 10, 0.28)';
        context.beginPath();
        context.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
        context.fill();
      });

      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const xd = particles[i].x - particles[j].x;
          const yd = particles[i].y - particles[j].y;
          const gap = Math.sqrt(xd * xd + yd * yd);
          if (gap < 105) {
            context.strokeStyle = 'rgba(10, 10, 10, ' + (0.11 * (1 - gap / 105)) + ')';
            context.beginPath();
            context.moveTo(particles[i].x, particles[i].y);
            context.lineTo(particles[j].x, particles[j].y);
            context.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    }

    const start = () => {
      if (!running && heroVisible && !document.hidden) {
        running = true;
        rafId = requestAnimationFrame(draw);
      }
    };
    const stop = () => {
      running = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    };

    hero.addEventListener('pointermove', (e) => {
      const b = hero.getBoundingClientRect();
      pointer.x = e.clientX - b.left;
      pointer.y = e.clientY - b.top;
    });
    hero.addEventListener('pointerleave', () => { pointer.x = -1000; pointer.y = -1000; });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        heroVisible ? start() : stop();
      }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

    resize();
    start();
  }

  /* ══════════════════════════════════════════
     INIT
  ══════════════════════════════════════════ */

  /* Used when GSAP is missing (CDN blocked / offline) or something throws:
     the page must always end up readable and usable. */
  function failSafe() {
    doc.classList.add('no-gsap');
    const preloader = $('#preloader');
    if (preloader) preloader.style.display = 'none';
    document.body.classList.add('is-ready');
  }

  function init() {
    initMobileNav();

    if (!hasGSAP) {
      failSafe();
      initFAQ();
      initExtendedBuilds();
      initHeroParticles();
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    if (window.ScrollToPlugin) gsap.registerPlugin(ScrollToPlugin);
    gsap.defaults({ ease: 'power3.out', duration: 0.8 });
    ScrollTrigger.config({ ignoreMobileResize: true });

    initProgressBar();
    initAnchorScroll();
    initFAQ();
    initExtendedBuilds();

    mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', motionSetup);
    mm.add(
      '(prefers-reduced-motion: no-preference) and (min-width: 769px) and (hover: hover) and (pointer: fine)',
      desktopSetup
    );
    mm.add('(prefers-reduced-motion: reduce)', reducedSetup);

    // Every initial state is applied — safe to show the page now
    document.body.classList.add('is-ready');

    initHeroParticles();

    // Layout shifts once fonts / lazy images arrive — re-measure all triggers
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshSoon);
    window.addEventListener('load', refreshSoon);
  }

  document.addEventListener('DOMContentLoaded', () => {
    try {
      init();
    } catch (err) {
      console.error('[portfolio] animation setup failed, falling back to static page:', err);
      try { if (mm) mm.revert(); } catch (e) { /* ignore */ }
      failSafe();
    }
  });
})();
