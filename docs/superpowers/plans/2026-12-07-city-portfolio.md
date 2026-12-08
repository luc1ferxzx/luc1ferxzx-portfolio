# KALIX City Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Native execution; one review at the end.

**Goal:** Replace the portfolio page with a clickable isometric city, keeping all content.

**Architecture:** Static page. Panel content lives in `<template>` elements so no media loads until opened. One script draws the SVG city, one handles panels.

**Tech Stack:** HTML, CSS, vanilla JavaScript (classic scripts). No Tailwind, no build step.

**Spec:** `docs/superpowers/specs/2026-12-07-city-portfolio-design.md`

## Global Constraints
- Works when `index.html` is opened directly; no `fetch`, no ES modules.
- All current text and media paths kept.
- No images or video load until their panel or tab opens.
- No sideways scrolling at 375 px.
- No commits unless Kyle asks.

## Review Focus
- Direct link such as `index.html#experience`, then Close: panel closes and stays on the site.
- Back and Forward after switching panels from the menu: view matches the address.
- Unknown hash: city shows, no error.
- Escape with a preview open: closes only the preview, and its video stops.
- Keyboard only: every place opens, focus returns after closing.

## Task 1: Content check
**Files:** Create `tests/check.py`
- [ ] Assert every file in `projects/` (except `Doc1.pdf`), `certs and achievements/` and `profile/` is referenced in `index.html`; all referenced media exists; no `<img>`/`<video>` outside `<template>`; templates `tpl-` + about, photo, logos, threed, shirts, video, experience, certs, code, contact exist; no `fetch(` in scripts.
- [ ] Run `python tests/check.py`; expect FAIL.

## Task 2: Page, city and panels
**Files:** Rewrite `index.html`; create `styles.css`, `city.js`, `app.js`
**Interfaces:**
- `city.js` draws into `#city`, creates `.pin[data-open="<route>"]` links in `#pins`, and marks buildings `.landmark[data-open="<route>"]`.
- `app.js` routes: `about, work, photo, video, experience, certs, code, contact` as `#<route>`; `work`/`photo` open Work on Photo, `video` on Video.
- [ ] Build, then `python tests/check.py`; expect PASS.

## Task 3: Verify
- [ ] Browser at desktop and 375 px: every place and tab, preview, Back, direct link, console clean.
- [ ] `reviewer` agent on the diff; fix findings.
