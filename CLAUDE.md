# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Utkarsh Mandavilli's personal portfolio, a single-page static site served by GitHub Pages from the root of `main` at the custom domain in `CNAME` (utkarshm.com). Pushing to `main` deploys; there is no build step, package manager, linter, or test suite.

## Commands

Preview locally from the repo root (a server is needed for the PDF modal's iframe to behave as it does in production):

```sh
python3 -m http.server 8000
```

## Architecture

The site is a "retro blueprint / signal lab" design made of two hand-written files: `index.html` and `assets/js/script.js`. `index.html` and `CNAME` must stay in the repo root for GitHub Pages.

- **Styling is Tailwind from its CDN, not a stylesheet.** `index.html` loads `cdn.tailwindcss.com` and sets `tailwind.config` inline in `<head>`, including the custom `blueprint-*` colour scale (950 to 100) and the JetBrains Mono / Space Grotesk fonts from Google Fonts. Use those `blueprint-*` classes instead of new hex colours. The few custom CSS rules (the blueprint grid, scope sweep animations) are in two `<style data-purpose="...">` blocks in `<head>`. The browser warning about the CDN build in production is expected.
- **Sections** are `<header>`, then `#about` (hero with photo and bio), `#pcb-designs`, `#labs`, `#skills`, an unnamed academic log, `#contact`, and a title-block `<footer>`. Most elements carry a `data-purpose` attribute naming their role, which is the easiest way to find things.
- **`assets/js/script.js` is one `DOMContentLoaded` handler split into numbered sections**: PDF modal, contact form, scrollspy nav, a HiDPI canvas helper, the hero oscilloscope, SVG schematics, the lab scopes, and one shared animation loop.
- **The `#about` hero has a live circuit board as its background.** `#heroCircuitBg` is an inline SVG (viewBox 1200×700) placed behind the photo and the translucent text panel. The section uses `isolate` so the SVG's `-z-10` stays inside it. It is `h-auto` below `lg` (scrolls with the top of the section) and `lg:h-full` with `slice` above. Pulses need no hand-kept coordinates: any `<path>` in that SVG with `data-pulses="N"` (optionally `data-speed`, `data-color`, `data-reverse`) gets N dots created by `script.js` section 6, moved along the path with `getPointAtLength`. Traces can be redrawn freely.
- **Animations share a single `requestAnimationFrame` loop** (section 8, `tick`). It draws the hero scope (`#heroWaveformCanvas`), the SVG animations, and the lab canvases (`#lab1Canvas`, `#lab5Canvas`, `#lab18Canvas`, `#lab21Canvas`). A new animated element should get a draw function called from `tick`, not its own loop. With `prefers-reduced-motion` the loop renders one frame and stops.
- **PDF modal is wired by class.** Any link with class `.pdf-trigger` opens its `href` in `#pdfModal` / `#pdfFrame`, titled from `data-pdf-title` or the link text. Ctrl/Cmd/Shift-click and middle-click still open the PDF normally.
- **The contact form does not submit anywhere.** It builds a `mailto:` link to the address hard-coded in `script.js`.

## Assets

Everything except `index.html` lives under `assets/`:

- `assets/js/` for the script
- `assets/images/` for images (`utkarsh-web.jpg` is the hero photo, a 1600px copy of the full-size `utkarsh.jpg`; `utkarsh-mandavilli.png` is the signature in the footer title block)
- `assets/docs/labs/`, `assets/docs/boards/`, `assets/docs/posters/` for PDFs by kind, with the resume and one-off documents directly in `assets/docs/`

Name new files in lowercase kebab-case with no spaces (`lab-11-12.pdf`, `board-3.pdf`) so links need no URL encoding. Paths in `index.html` are relative to the repo root. Moving or renaming a file changes its public URL, so update the link in the same change.

Some committed files are not referenced by the page: `assets/docs/fred-technical-document.pdf`, the three GSA posters, and the full-size `assets/images/utkarsh.jpg`. The root `styles.css` belongs to the previous design and is no longer loaded.

`assets/docs/boards/board-4.pdf` is about 20 MB; avoid adding more files that size, since GitHub warns at 50 MB and rejects files over 100 MB.
