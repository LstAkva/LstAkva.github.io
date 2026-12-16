# Boburshox Xamraqulov — Portfolio

Personal site of Boburshox Xamraqulov, 3D & web designer from Tashkent, Uzbekistan.
Hosted on GitHub Pages (`lstakva.github.io`).

## Structure

- `index.html` — page markup: hero (spinning 3D cube of renders), About, Work, Experience, Contact
- `styles.css` — all styles (paper/ink palette, vermilion accent `#ff4a1c`)
- `js/main.js` — cube spin/drag, gallery filters, lightbox, scroll reveals, Tashkent clock, copy-email, contact form (no dependencies)
- `favicon.svg` — BX monogram
- `images/work/thumbs/` — gallery thumbnails (WebP, max 720px)
- `images/work/full/` — lightbox images (WebP, max 1600px)
- `images/work/*.jpg|png` — original renders (not loaded by the page)

Fonts: Unbounded (display), Manrope (text), JetBrains Mono (labels) from Google Fonts.

## Editing

- **Contact email:** `data-email` on `<form id="contact-form">`, plus the big email link and copy button in the Contact section, plus `email` in the JSON-LD block in `<head>`.
- **Adding a project:** export a thumbnail (≤720px) to `images/work/thumbs/` and a large version (≤1600px) to `images/work/full/`, copy one `<li>` in `#gallery`, then update `href`, `src`, `width`/`height`, `alt`, `data-title`, `data-cat` (characters / products / spaces / objects) and the filter counts. Add `class="g-wide"` or `class="g-tall"` to the `<li>` for a bigger tile.
- **Cube faces:** the six `.face` elements in the hero use gallery thumbnails; swap the image URLs to feature different renders.

## Run locally

```sh
python -m http.server 8765
```

Then open http://localhost:8765.
