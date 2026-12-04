# Ritwik Nimaai — Portfolio

Personal portfolio website showcasing engineering projects, technical skills, and passion for Artificial Intelligence and Machine Learning.

**Live Website:** [https://ritwiknimaai.vercel.app/](https://ritwiknimaai.vercel.app/)

<!-- TODO(user): Add portfolio screenshot: ![Portfolio Screenshot](images/screenshot.png) -->

---

## Sections

1. **[01 / Hero]** — Interactive introduction featuring a canvas particle background, circular arc SVG draw, animated name marquee, and role overview.
2. **[02 / About]** — Educational background, academic journey at Coimbatore Institute of Technology (CIT), and current focus areas.
3. **[03 / Projects]** — Selected engineering work including StreamSnatch, Signify, and Dodge Drone.
4. **[04 / Skills]** — Dual-row infinite tech ticker, core competency progress bars, and personal engineering code of conduct.
5. **[05 / Contact & FAQ]** — Interactive accordion addressing FAQs, direct contact actions, and verified social links.

---

## Tech Stack

Built with vanilla web technologies plus [GSAP](https://gsap.com) for animation. There is no framework and no build step; GSAP, ScrollTrigger and ScrollToPlugin load from the jsDelivr CDN (pinned to 3.15.1 with SRI hashes):

- **HTML5**: Semantic document structure, ARIA accessibility roles and state attributes, Schema.org Person JSON-LD, Open Graph, and Twitter metadata.
- **CSS3**: Vanilla CSS with custom properties (CSS variables), CSS Grid, Flexbox, compositor-only looping animations (gradient drift, marquee, ticker), responsive media queries, and `prefers-reduced-motion` support. Anything GSAP animates has no CSS transition or hidden start state, so the two never fight.
- **JavaScript (ES6+) + GSAP**:
  - Session-aware preloader feeding a single master `gsap.timeline()` (nav reveal, masked headline slide-up, subtitle fade, CTA pop)
  - Bidirectional `ScrollTrigger` entry **and** exit animations across About, Projects, Skills and Contact: every element slides in as you arrive and slides/fades out as you leave, and the whole thing replays on every pass in either direction (headings roll through their masks, skill bars refill, the doodle arrow redraws)
  - Scrubbed scroll-progress bar and scroll parallax
  - Project-card hover (scale, overlay sweep, tilt)
  - Trailing dot/ring cursor with blend-mode changes, and magnetic buttons / social links
  - `gsap.matchMedia()` gates: cursor, magnetic and parallax effects run only on hover + fine-pointer desktops; everything is skipped under `prefers-reduced-motion`
  - Canvas-based hero particle field with debounced resizing
  - Responsive accessible navigation menu
  - Accessible FAQ accordion with ARIA state synchronization
  - If the CDN is unreachable the site falls back to a fully visible static page
- **Typography**: Google Fonts (`Inter`, `Barlow`, `Barlow Condensed`).

---

## Deployment

Configured for automatic zero-configuration static site deployment on **Vercel**:

