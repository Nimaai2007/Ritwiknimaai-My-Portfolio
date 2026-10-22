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

Built strictly with clean, modern vanilla web technologies without runtime frameworks or build-tool dependencies:

- **HTML5**: Semantic document structure, ARIA accessibility roles and state attributes, Schema.org Person JSON-LD, Open Graph, and Twitter metadata.
- **CSS3**: Vanilla CSS with custom properties (CSS variables), CSS Grid, Flexbox, hardware-accelerated animations, glassmorphism effects, responsive media queries, and `prefers-reduced-motion` accessibility support.
- **JavaScript (ES6+)**: Zero-dependency client-side scripting powering:
  - Session-aware preloader with automatic failsafe
  - `IntersectionObserver` scroll-reveal and loop-pausing triggers
  - Canvas-based hero particle field with debounced resizing
  - Responsive accessible navigation menu
  - Accessible FAQ accordion with ARIA state synchronization
  - Custom cursor follower and magnetic button interactions
- **Typography**: Google Fonts (`Inter`, `Barlow`, `Barlow Condensed`).

---

## Getting Started Locally

### Option 1: Direct File Opening
Open `index.html` directly in any modern web browser:
```bash
# Double-click index.html or open via browser
```

### Option 2: Local HTTP Server
Run with any lightweight static server:
```bash
# Using npx serve
npx serve .

# Or using Python 3
python -m http.server 3000
```
Then visit `http://localhost:3000` (or the port specified in terminal output).

---

## Project Structure

```text
Portfolio/
├── css/
│   └── style.css       # Complete stylesheet (tokens, layout, components, animations)
├── js/
│   └── script.js       # Client interaction, particles, observers, and navigation
├── images/
│   ├── GitHub.svg      # GitHub icon
│   ├── Linkedin.png    # LinkedIn icon
│   └── image.png       # Hero and skills portrait image
├── index.html          # Semantic HTML document with SEO and accessibility metadata
├── robots.txt          # Search engine crawler directives
├── sitemap.xml         # XML sitemap for search indexing
├── .gitignore          # Git exclusion rules
└── README.md           # Project documentation
```

---

## Deployment

Configured for automatic zero-configuration static site deployment on **Vercel**:
- Continuous deployment automatically deploys commits pushed to the `main` branch.
- Root directory serves `index.html` with static assets loaded from relative paths.
