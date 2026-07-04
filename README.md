# Design by Ritwik Nimaai — Personal Portfolio

A single-page personal portfolio website built with vanilla HTML, CSS, and JavaScript. Features a scroll-driven hero, mask-reveal section headings, an infinite tech-stack ticker, and an accordion FAQ — inspired by the withhoney.com aesthetic.

**Live preview:** open `index.html` in a browser (or serve the folder with any static file server).

---

## 🧩 Sections

| # | Section | Description |
|---|---------|--------------|
| 01 | **Hero** | Animated preloader, scrolling name track, and rotating arc accents |
| 02 | **About** | Short bio — M.Sc. AI & ML student at CIT, currently open to internships |
| 03 | **Projects** | Selected work: StreamSnatch, Signify, Dodge Drone |
| 04 | **Skills** | Dual-direction tech ticker + a personal "Code of Conduct" list |
| 05 | **Contact** | FAQ accordion, email CTA, and social links |

## 🛠 Built With

- **HTML5** — semantic, accessible markup (ARIA labels/roles throughout)
- **CSS3** (`css/style.css`) — custom animations, scroll reveals, glassmorphism-inspired UI
- **Vanilla JavaScript** (`js/script.js`) — scroll interactions, ticker, and FAQ accordion logic
- **Google Fonts** — Barlow, Barlow Condensed, Inter

No frameworks, build tools, or dependencies — it runs directly in the browser.

## 📁 Project Structure

```
Portfolio/
├── index.html        # Main page markup
├── css/
│   └── style.css      # All styling and animations
├── js/
│   └── script.js       # Interactivity (scroll reveals, ticker, FAQ)
├── images/
│   ├── image.png        # Hero portrait
│   ├── Linkedin.png       # LinkedIn icon
│   └── GitHub.svg          # GitHub icon
└── README.md
```

## 🚀 Getting Started

Clone the repo and open the file directly, or serve it locally:

```bash
git clone https://github.com/Nimaai2007/Ritwiknimaai.git
cd Ritwiknimaai

# Option 1: just open it
open index.html          # macOS
start index.html         # Windows

# Option 2: serve it (recommended for consistent asset loading)
python -m http.server 8000
# then visit http://localhost:8000
```

## 📌 Featured Projects Shown on the Site

- **StreamSnatch** — Multi-platform media downloader with a glassmorphism dark UI, batch downloads, playlist support, and browser cookie extraction for authenticated content. *(Python, Streamlit, yt-dlp, FFmpeg)*
- **Signify** — Hand-sign analysis via computer vision, predicting grammatically correct sentences using an LLM. *(Python, OpenCV, Google MediaPipe, LLMs)*
- **Dodge Drone** — WiFi CSI-based ambient motion tracking for elder care and fall detection, with ESP32 firmware, a TCN+LSTM classifier, a FastAPI microservice, and a live React dashboard. *(ESP32, Python, FastAPI, React)*

## 📬 Contact

- **Email:** [ritwiknimaai@gmail.com](mailto:ritwiknimaai@gmail.com)
- **LinkedIn:** [Ritwik Nimaai](https://www.linkedin.com/in/ritwik-nimaai-8b8585374)
- **GitHub:** [@Nimaai2007](https://github.com/Nimaai2007)

## 📄 License

No license file is currently included in this repository. All rights reserved by default unless you add a license (e.g., MIT) if you'd like others to reuse the code.

---

<p align="center">© 2026 Ritwik Nimaai · CIT, Coimbatore · AI &amp; ML</p>
