# Boburshox Xamraqulov — Portfolio

Personal site of Boburshox Xamraqulov — economics student at Central Asian University, Python developer and designer from Tashkent, Uzbekistan.
Hosted on GitHub Pages (`lstakva.github.io`).

## Structure

- `index.html` — page markup: hero (interactive Python-style console), About, Projects (ZakoWhat + live GitHub repos), Visuals (posters + past 3D renders), Journey (timeline, recognition, toolbox), Contact
- `styles.css` — all styles (paper/ink palette, vermilion accent `#ff4a1c`)
- `js/main.js` — hero console (commands, quiz, calculator, pointer tilt), live GitHub repo list, gallery filters, lightbox, scroll reveals, Tashkent clock, copy-email, contact form (no dependencies)
- `favicon.svg` — BX monogram
- `images/work/thumbs/` — gallery thumbnails (WebP, max 720px)
- `images/work/full/` — lightbox images (WebP, max 1600px)
- `images/work/*.jpg|png` — original renders (not loaded by the page)

Fonts: Unbounded (display), Manrope (text), JetBrains Mono (labels) from Google Fonts.

## Editing

- **Contact email:** `data-email` on `<form id="contact-form">`, plus the big email link and copy button in the Contact section, plus `email` in the JSON-LD block in `<head>`.
- **Adding a project:** export a thumbnail (≤720px) to `images/work/thumbs/` and a large version (≤1600px) to `images/work/full/`, copy one `<li>` in `#gallery`, then update `href`, `src`, `width`/`height`, `alt`, `data-title`, `data-cat` (posters / characters / products / spaces / objects) and the filter counts. Add `class="g-wide"` or `class="g-tall"` to the `<li>` for a bigger tile. For posters, add `g-poster` and a `style="--tile-bg:#hex"` matching the design so the whole poster shows uncropped.
- **Projects / timeline:** edit the `#projects` and `#journey` sections in `index.html`. The "Latest repositories" card loads your newest public GitHub repos automatically.
- **Console commands:** edit the `COMMANDS` and `QUIZ` objects in `js/main.js`; the chip buttons come from `mainChips`.
- **Cache:** after changing CSS or JS, bump the `?v=` number on the `styles.css` and `main.js` links in `index.html` so returning visitors get the new files.

## Run locally

```sh
python -m http.server 8765
```

Then open http://localhost:8765.
