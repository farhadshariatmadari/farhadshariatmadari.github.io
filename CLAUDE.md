# Farhad Shariatmadari — portfolio site

Live: **https://farhadshariatmadari.github.io** · Repo: `farhadshariatmadari/farhadshariatmadari.github.io`
Also on Vercel (Nov 2026): **https://farhadshariatmadarigithubio.vercel.app**, project
`farhadshariatmadari.github.io` in the `farhad-personal1` team, deployed from the
same repo.

Static site, no build step, no package.json. Deployed from `main` by both GitHub
Pages and Vercel. The canonicals still point at github.io.

## Deploying

```bash
git add -A && git commit -m "message" && git push
```

Live in ~1 minute on both hosts. That is the entire deploy process — no build,
no CI. Vercel builds nothing; it serves the repo root as static files, and
`vercel.json` is its only config (next section).

## Local preview

```bash
npx serve -l 4321 .
```

`.claude/launch.json` defines this as the `portfolio` server for the preview tool.

## Internal links are extensionless — don't write `.html`

The files on disk are still `Work.html`, `About.html`, … but **every internal
link omits the extension**: `href="Work"`, `href="How-I-Work"`, and the home
link is `href="./"` so it lands on the bare domain rather than `/index.html`.
This also covers the 9 `data-href` attributes on the home page's cards, which
`onCardClick` feeds straight to `window.location.href`.

It works because GitHub Pages resolves `/Work` to `Work.html` on its own — no
Jekyll (there's a `.nojekyll`), no rewrite config, nothing to maintain. `npx
serve` does the same locally via its default `cleanUrls`, so preview matches
production.

**Vercel does not do this by default.** Without `vercel.json` every page but
the home page was Vercel's own `404: NOT_FOUND`. `vercel.json` sets
`cleanUrls: true` (serves `/Work` from `Work.html`, and 308-redirects
`/Work.html` to `/Work`) and `trailingSlash: false` (308s `/Work/` to `/Work`).
Don't delete it.

Both hosts are **case-sensitive**: `/work` is a 404. `npx serve` on macOS is
not (the disk isn't), so it can't show you that. The 404 page sends a
wrong-case page name straight to the right one (see "Failure pages").

- **Don't restructure into `Work/index.html` folders.** `/Work/` has no file
  (Vercel redirects it, and on GitHub Pages the 404 page does), and moving the files would change the URL depth and break every relative
  `assets/…` and `./studio.js` path on the page. Flat files at the root are
  what makes the relative paths work.
- The old `Work.html` URLs still resolve — they're the real filenames — so any
  link shared before Aug 2026 keeps working. That leaves each page reachable at
  two URLs, which is why every page carries a `<link rel="canonical">`
  pointing at the extensionless form.
- Adding a page means adding its canonical tag too, right after `<title>`,
  adding it to `PAGES` in `tools/seo-head.py`, and running that script (next
  section). Also add it to `PAGES` in `status.js` (so the 404 page can
  suggest it), and load `status.js` in its `<head>`. The generators do that.

## Search (`tools/seo-head.py`, `sitemap.xml`, `robots.txt`)

Set up in Oct 2026 so that searching Farhad's name, in English or in Persian,
finds the site.

- **Search tags sit in `<head>` between `<!-- seo:start -->` and `<!-- seo:end -->`.** The
  block holds the canonical, `<title>`, description, `og:*` and the favicon. The case and
  page generators keep the block and rewrite its title and description, so edit those in the
  generator. For the home pages and Behinto edit the block itself.
- `python3 tools/seo-head.py` (`--check` to preview) keeps the blocks consistent.

- The home page's block also holds a JSON-LD graph (`Person` + `WebSite`).
  `alternateName` carries the Persian spellings (فرهاد شریعتمداری, and the
  ZWNJ form), and `sameAs` carries LinkedIn and GitHub. Add any new public
  profile there; a link from that profile back to the site counts as much.
- The script also writes `sitemap.xml`, with each page's last commit date as
  `<lastmod>`. Run it after committing a content change if you want that date
  current. `robots.txt` is static and points at the sitemap.
- Every footer's bottom line has the Persian name in a `<bdi lang="fa">`, so it
  exists as visible text on all 16 pages. It uses `system-ui` because
  JetBrains Mono has no Persian glyphs, and `nowrap` so the name never splits
  at 320px.
- **Google Search Console ownership is proved two ways (Oct 2026):** the
  `google-site-verification` meta in `index.html`'s seo block, and
  `google9065f1fe6f7c74c5.html` in the root. **Delete neither.** Google keeps
  re-checking, and the property is un-verified once both are gone. The script
  carries the meta through re-runs, and it belongs in the block.
- Not done yet: there's no `og:image` (needs a 1200×630 PNG).

## Failure pages (`404.html`, `offline.html`, `500.html`, `status.js`, `sw.js`)

Added Nov 2026. Three pages for when something is wrong, in the site's own
design: the nav, the 64px hero grid, and a `farhad.fig` window like the home
hero's, each with its own scene drawn from the logo's geometry. On 404 the
mark is a dashed ghost in an empty frame and the "Farhad" cursor goes looking
for it. Offline, the mark is greyed under a "reconnecting…" toast. On 500,
the middle arm is knocked loose and keeps trying to snap back into place.

**They are plain HTML** and share `status.css` and `status.js`.
They exist for the moments when React, unpkg or the network is missing, so
they can't depend on any of them. Rules that follow from that:

- **Every path is absolute** (`/status.css`, `/assets/…`, `/Work`). The 404
  page answers at any depth (`/a/b/c`), and the service worker serves the
  other two at the failing page's own URL.
- **Web fonts are optional**: `media="print" onload="this.media='all'"`. A
  render-blocking font request that hangs, as it can when the internet is
  filtered rather than off, would hold the page blank. The fallback stacks
  are `system-ui` and `ui-monospace`.
- Everything in `status.css` is scoped under `.st`, because the same markup is
  also shown as an overlay on top of a normal page (below).
- `noindex`, not in `sitemap.xml`, not in `seo-head.py`'s `PAGES`.

What serves each one:

| Page | Shown when | By |
|---|---|---|
| `404.html` | no file at the URL | GitHub Pages and Vercel, natively, with status 404 |
| `offline.html` | a page can't be fetched and the visitor's internet is down | `sw.js` |
| `500.html` · `server` | the host answers 5xx (it's shown with that status) | `sw.js` |
| `500.html` · `unreachable` | a page can't be fetched, but the internet works | `sw.js` |
| `500.html` · `runtime` | React, ReactDOM or Babel failed to load from unpkg | `status.js`, as an overlay |
| `500.html` · `slow` | still no render after 20s | `status.js`, as an overlay |

The four 500 causes are one page. `data-reason` on `<body>` picks the
heading and paragraph (`[data-when]` in the CSS). With no reason, as on a
direct visit or with JS off, it reads as `server`.

**`status.js`** loads in the `<head>` of all 16 pages. Its render watchdog (`runtime` and
`slow`) was for the old React pages and does nothing without an `<x-dc>`. It also:

- Registers `sw.js`, **on HTTPS only**, so a localhost preview never gets a
  worker that outlives it (and later intercepts some other project on 4321).
- The status pages' behaviour. On 404, a single path segment that matches a
  page in another case or with `.html`/a trailing slash goes straight there
  (`/work` → `/Work`, `/index.html` → `/`), with `location.replace`, and only
  when the target differs from the current path, so it can't loop.
  Otherwise it suggests the nearest page ("Did you mean /Zeero?"): an alias
  (`portfolio` → Work, `mehr` → DigiKala-Mehr) or edit distance, trying the
  last segment first. Offline, it checks again at 5, 10, 20, then every 30s,
  and on the `online` event, and reloads once the page answers. Opened at
  their own address (`/offline`, `/500`), "Try again" becomes "Go to the home
  page", since a reload would only show the same page.

**`sw.js` caches the status pages, never the site.** It
passes every navigation through, with navigation preload so the worker
costs no startup time. It only steps in on a 5xx or a failed fetch. To tell
"you're offline" from "the site is down", it probes two unrelated hosts
(gstatic's `generate_204`, Cloudflare's `cdn-cgi/trace`) with a 4s cap.
`navigator.onLine` alone can't tell, because it stays true on a network
with no internet. It fills in the empty `data-reason=""` on `500.html`'s
`<body>` (a regex anchored on `<body`; the comment above it mentions the
attribute too, and a plain string replace hit the comment first). **Bump
`VERSION` in `sw.js` after changing any precached file**, or returning
visitors keep the old copies.

Testing: the preview runs on http, so status.js won't register the worker.
Register it by hand in the console (`navigator.serviceWorker.register('/sw.js')`,
which localhost allows), stop the server, and navigate: you get the
`unreachable` page. **Unregister it afterwards**, and clear its cache.
`npx serve` gives the 404 page its 404 status like the hosts do. The hidden
preview pane often screenshots the pages mid-fade-in. Check
`document.getAnimations()` rather than trusting the picture.

## How the pages are built (Jan 2027)

All 16 pages are plain HTML: no x-dc, no React, no Babel. The text is in the file
and shows without JavaScript. **Most pages are generated: edit the script, not the page.**
The scripts are in `docs/`, which stays on Farhad's machine because this repo is public.

| Pages | Written by | Own files |
|---|---|---|
| `index.html`, `fa.html` | `docs/story-e/mk_e.py` | `home.css`, `home-e.css`, `home-e-fa.css`, `home-e.js`, `f-pull.js`, `ways.js` |
| `Behinto.html`, `Behinto-fa.html` | by hand | `behinto.css`, `behinto.js` |
| the other eight cases | `docs/cases/mk_cases.py`, text in `docs/cases/content.py` | `case.css`, `case.js` |
| `Work`, `About`, `How-I-Work`, `Contact` | `docs/pages/mk_pages.py` | `case.css`, `pages.css`, `pages.js` |

`studio.css` / `studio.js` and `glass.css` / `glass.js` are shared by all of them.

- **The home hero's F is the logo cut into 68 tiles** (9 × 11 over its 61 × 84 box). Front
  faces are slices of `logo-mark.svg`, back faces are cells of `assets/f-atlas.webp`. The
  order of `P` in `home-e.js` is the order of the atlas; change both together. A whole logo
  sits under the tiles (`.fm::before`), or the round corners look notched.
- **His portrait tile opens by time, not by scroll position.** A small scroll sets `goal`, a
  spring runs it. Sizes are measured once in `measure()`. Resting tiles get `.fm.still`
  (flat, no 3D) so the page scrolls freely.
- **A project's card grows into its page.** `studio.js` gives the pressed `.pc`, `.next` or
  `.wk` the name `case` on `pageswap`, and `.cs` on the next page carries the same name.
- Each case sets its colours on `<body>`: `--c`/`--i` card, `--p`/`--pi` pale, `--d` dark.
  The same colours are in `NEXT` in `mk_cases.py`; Work and How I work read them from there.
- **Each case has one piece to try**: team (Trio), 1,000 carts (Mehr), rules by age (Safes),
  the ride (Zeero), the chat (Agrino), filters (Vendora), organisations (Sharif AICT). They
  are real controls with a readable resting state, and say when they are redrawn.
- **Work** is one screen of nine names that recolours the page at ≥1000 × 560 with a mouse.
  Anywhere else the same list is nine cards. Arrow keys move through the names.
- **How I work**: the step on screen draws its stroke of the F. The hero's F can be pulled;
  `data-names` on the svg sets what its parts are called.
- The header takes its colour from the `[data-nav]` section under it, and paints itself in
  that section's background once scrolled.
- Emphasis: `.k` key words, `.cap` one marked phrase per section, `.hue` coloured words,
  `.hl` in quotes. In the generators these are `**word**` and `==phrase==`. Don't put `.k`
  inside a flex container: each bold becomes a column.
- `studio.js` does its scroll work inside Lenis's own frame (`lenis:ready`).

### Persian pages and the dialogs

- `/fa` and `/Behinto-fa` are the right-to-left twins. **A change to one page needs the same
  change in its twin.** The other pages have no Persian version, so links to them say «انگلیسی».
- Text written by JavaScript uses `T('English', 'فارسی')`; `studio.num()` gives Persian digits.
- `fa.css` loads late: Vazirmatn (`assets/fonts/`, OFL, self-hosted), no letter-spacing (it
  breaks Persian joins), looser lines, and what must be mirrored by hand.
- `#with-me` on both home pages has five tiles, each opening a `<dialog>` (`#project`,
  `#team`, `#ai`, `#website`, `#hire`). A link with that hash opens it. Don't reuse the ids.

### Forms

The dialogs (`ways.js`) and Contact (`pages.js`) POST to **Web3Forms**, which emails Farhad.

- The access key is **public by design**: it can only deliver to his inbox. Keep it in the client.
- One field takes an email or a mobile, and only that is required. Persian and Arabic digits
  are accepted and sent as Latin ones.
- Success shows **only on `success: true`**. A failure or a 15s timeout keeps what was typed
  and offers a prefilled `mailto:`. `botcheck` is the honeypot.
- **Stub `fetch` when testing**, or a real email is sent.

### The design before 2027

Nothing loads `support.js`, `responsive.css`, `motion.js`, `prism-grid.js`,
`pointer-highlight.js`, `text-roll.js`, `border-glow.js`, `spotlight-card.js`,
`pixel-card.js`, `halo-field.js` or `vector-mark.js` any more. `tools/responsive-classes.py`
and `tools/motion-attrs.py` belong to them too. Their notes are in git: `git show 254a8c4:CLAUDE.md`.

## Smooth scroll (`smooth-scroll.js`)

[Lenis](https://lenis.dev) 1.3.26, on all 16 pages, as one line in each
`<body>`'s end: `<script src="./smooth-scroll.js"></script>`. It eases wheel and
trackpad scrolling over the browser's real scroll, so `scrollY`, `position:
sticky`, IntersectionObserver and back-button restoration are all untouched.
`lerp` is 0.075, softer than the 0.1 default, at Farhad's request.
Touch stays native (`syncTouch` off).

The file loads Lenis from unpkg itself (pinned, with SRI) instead of taking a
second `<script>` tag, because x-dc re-creates helmet scripts with
`createElement`, which makes them async, and two tags would run in network
order. If unpkg is down the page just scrolls natively. Upgrading means changing
`SRC` and `SRI` together:

```bash
curl -s https://unpkg.com/lenis@X.Y.Z/dist/lenis.min.js | openssl dgst -sha384 -binary | openssl base64 -A
```

What page markup can use, anywhere:

| Markup | Effect |
|---|---|
| `<a href="#id">` | glides there, landing just under the sticky header |
| `data-scroll-to="#id"` / `"top"` / `"bottom"` / px / selector | the same, on any element |
| `data-scroll-offset="-24"` · `data-scroll-duration="1.6"` | optional, with either of the above |
| `data-speed="0.15"` | parallax. 0.1–0.3 sinks it, negative lifts it |
| `data-speed-rest="entry"` | with `data-speed`: rests at entry, then drifts one way (below) |
| `data-lenis-prevent` | native scroll inside that element |

From scripts: `window.smoothScroll.to(target, opts)`, which works whether
or not Lenis loaded, and `window.lenis` once it has.

- **`allowNestedScroll: true` is load-bearing.** Behinto and Medio put tall
  screenshots in 560px `overflow-y: auto` frames, and Contact has a textarea.
  Without the option, the wheel over them scrolls the page and the frames
  become unscrollable with a mouse. At a frame's end the wheel passes back to
  the page.
- **The header height is written to `<html>`'s `scroll-padding-top`.** Lenis's
  `scrollTo` reads that, so anchors clear the header, and the browser's focus
  scrolling reads it too. It is re-measured on resize and before every scroll,
  because the nav changes height at its breakpoints.
- `waitFor()`, `live()` and `landOnHash()` were written for the old runtime, where the markup
  arrived late. They are harmless now, and `landOnHash()` still lands `#with-me` links.
- Under `prefers-reduced-motion`, Lenis stops easing the wheel and makes
  `scrollTo` instant (`respectReducedMotion`), and parallax is off.
- lenis.dev's "templates" are Framer sites. They don't port to this runtime.
  Lenis itself is the only part that does.

No page uses `data-speed` or `data-scroll-to` now; they still work.

## Logo and favicon

Two hand-built SVGs in `assets/`:

- `logo-mark.svg` — the F mark on a transparent ground, used in the nav (19×26)
  and footer (16×22) of all 16 pages.
- `favicon.svg` — the same mark on the dark rounded tile, linked from every
  search block as `rel="icon" type="image/svg+xml"`.

**These were reconstructed as vector from a flattened logo sheet, not exported
from the original source.** They are a close match, not a byte-exact copy — if
the real vector ever turns up, replacing these two files updates the whole site,
since nothing else references the artwork.

Construction, shared by both files: a 61×84 user space, two round-capped strokes
of width 27 — `M13.5 70.5V13.5H47.5` for the stem and top arm, `M13.5 46H34` for
the middle arm — over a blue→lavender diagonal gradient.

Two things to preserve if you edit them:

- The dark wedge where the strokes cross is the middle arm **re-stroked through a
  mask of the main shape**, not `mix-blend-mode: multiply`. Multiplying two blues
  keeps the blue channel high and lands on a bright indigo rather than the near
  navy in the source art; masking also survives `<img>` and favicon rendering,
  where blend modes and isolation are less dependable.
- That mask needs `maskUnits="userSpaceOnUse"` with an explicit region. The
  masked element is a horizontal line, so its geometry bbox has zero height and
  a default `objectBoundingBox` region collapses to nothing — the wedge silently
  disappears.

Still missing, because this machine has no rasteriser (no rsvg/imagemagick/inkscape):
`apple-touch-icon.png` (180×180) and an Open Graph share image (1200×630). Both
must be PNG — SVG is not accepted for either. `index.html` has `og:title` and
`og:description` but no `og:image`.

## Images

24 screenshot PNGs in `assets/`, already optimised (14.1 MB → 2.9 MB), plus the
four testimonial avatar JPEGs below and the four `hero-*.png` variants of the
retired hero reel (unreferenced). If
you add more screenshots:

```bash
sips --resampleWidth 2320 file.png            # only if wider than 2320
pngquant --quality=70-95 --skip-if-larger --strip --force --output f.png f.png
oxipng -o 2 --strip safe file.png
```

2320px is 2× the 1160px max render width, so it stays retina-sharp. **Always
eyeball the result** — pngquant is lossy and photo-heavy screenshots can band.

The hero reel is the one place that does *not* use the 2320px originals — they
render at 460px there and four of them above the fold is 595 KB. Its variants are
cut from the same sources at 920px (desktop shots) and 420px (phone shots), same
pngquant/oxipng pass, 175 KB for all four:

| Reel asset | Cut from |
|---|---|
| `hero-trio.png` | `trio-devices.png` |
| `hero-behinto.png` | `behinto-recommendations.png` |
| `hero-mehr.png` | `mehr-project-desktop.png` |
| `hero-zeero.png` | `zeero-map-reserve.png` |

`About.html` has an automatic fallback: if `assets/farhad-sketch.png` is missing
the page shows a placeholder instead of a broken image, and restores itself when
the file returns.

One project has **no screenshots at all** (Safes), and it uses the hatch
placeholder. See `assets/MISSING-ASSETS.md`.

### Medio's screens are WebP, not PNG

The 13 `assets/medio-*.webp` files (1 MB in all) arrived from Farhad as
already-compressed WebP at 2000px or less, so they skip the PNG pass above and
are mostly copied byte-for-byte. Five were cut with `cwebp -crop` (q88) from
the supplied originals, which are not in the repo:

- `medio-dashboard-top` and `medio-dashboard-feed` are the top and middle of one
  tall dashboard capture. The hero shows the first; the feed crop drops the
  empty sidebar column, so there is no repeat of what the hero already shows.
- `medio-reason-builder` has the sidebar cut off. That keeps its question text
  legible at the ~840px it renders at.
- `medio-appointment-detail` is cut tight to the modal's edge. The CSS
  `border-radius: 3.2% / 2.04%` is the modal's own 24px corner as a share of
  750×1177, so the dark backdrop's anti-aliased corner pixels never show. Re-cut
  the image and that ratio has to change with it.
- `medio-mobile-appointments` and `medio-mobile-fees` were PNGs, converted to WebP.

The chats and dashboard-feed pair share one `aspect-ratio` box with
`object-fit: contain`. Their ratios differ (1.61 vs 1.69), and the box's
`#0c0e12` matches both screenshots' own background, so the letterbox is
invisible. Don't change that colour on its own.

### Agrino's screens are WebP too

The 13 `assets/agrino-*.webp` files (about 0.9 MB in all) came from Farhad in Oct
2026, in three batches. The third was `consult-request`, which he asked for as
the businesses block's example. Everything that arrived as WebP is copied byte-for-byte.
The four PNGs (`my-ads`, `channel`, `business-clan`, `farmers-office`) were
converted with `cwebp -q 88`. `agrino-ad-flow.webp` is a whole conversation as
one strip, only 274px wide, so it sits in a 560px scroll frame at about its
native width. Give it a wider column and it goes soft. The second batch is a
newer chat style (robot avatar, one "all products" pill), and its three price
screens (`prices`, `wheat-price`, `price-alert`) are the hero. The older-style
market-bot screens are the four numbered steps below it, and `market-bot` is
also the home card-stack image. A wheat-bot intro screen from the first batch
was dropped when the hero changed.

### Vendora's screens are WebP too

The 8 `assets/vendora-*.webp` files (about 0.6 MB) came from Farhad in Oct
2026 as WebP at 2000px or less. Six are copied byte-for-byte. Two were cut
(q88) from the supplied originals, which are not in the repo:

- `vendora-media-picker` arrived with the dialog's 20% black scrim baked in as
  alpha around it. It is cropped to the dialog's edge, and the scrim is taken
  back out of the anti-aliased corner pixels (alpha unmixed, colour
  un-premultiplied), so the corners are transparent. The CSS
  `border-radius: 0.64% / 0.94%` (its 10px corner of 1564×1067) only shapes
  the shadow. It is the hero's front layer, over `vendora-inventory`, which
  is also the home card-stack image.
- `vendora-filter-states` has 8px off the top, where a Figma frame label was
  cut in half by the capture.

`filter-states` and `save-view` are Figma boards, not screens. Their frames
are too small to read on the page, so the captions carry the detail. The two
pairs below them (collection + variant, sign-up + settings) sit in grid
columns set to the images' aspect ratios (`900fr 958fr`, `1600fr 1538fr`),
which makes each pair exactly the same height. Re-cut one and its `fr` has to
change with it. The screens carry Greek sample data (Athens, Thessaloniki,
a Greek business entity), while the copy says "European launch". Farhad is
fine with Greece showing there (Oct 2026), so leave the screens as they are.

### Sharif AICT's screens are WebP too

The 7 `assets/sharif-*.webp` files (about 0.4 MB) are the National AI
Platform, from Farhad in Oct 2026 as 2000px WebP. Persian and right to left,
so the page's captions say "on the right" where an LTR page would say left.
Three are copied byte-for-byte. Four were cut (q88, the strip q90) from the
supplied originals, which are not in the repo:

- `sharif-infrastructure` is the top 1000px of 1300. The rest was empty canvas
  under the cards, and it set the hero's height, because the studio window is
  the lower layer. It is also the home card-stack image (`object-position:
  top right`, so the sidebar and its logo show).
- `sharif-support-panel` is cut tight to the dark help panel, out of a capture
  of the infrastructure page with the panel open. The CSS `border-radius:
  1.5% / 1.9%` is its ~11px corner as a share of 725×573.
- `sharif-org-picker` is the middle 722×854 of a mostly white 2000px frame.
- `sharif-handoff-signup` loses its right 12px, a Figma scrollbar.

The hero's studio sits at `margin-top: calc(32.7% + 32px + 18px)`. That is
the prompt's depth (44% down a 1300/2000 image, scaled by the back window's
width over the front's, 8/7), plus the 32px window bar and clearance. A plain
% put the studio over the prompt below ~800px, because the bar doesn't shrink.
The phone layout has its own numbers. Swap either hero image and both have to
be re-derived. Both windows reveal at `data-gsap-start="top bottom"`, so a
window that is half in view on arrival doesn't sit invisible until a scroll.

`sharif-handoff-signup` is a 4.7:1 Figma board. It holds 880px and scrolls
sideways in its frame below ~940px, and the "four states" list beside the org
picker spells out what its Persian frame labels and notes say. The screens'
sample data (olivia@untitledui.com, a university seal as the org avatar,
`Playload` on the code tabs) is in Farhad's files as supplied.

### Testimonial avatars

Four real photos, all present, one per testimonial card on `index.html`:

| File | Person |
|---|---|
| `assets/testimonial-soheil-tehranipour.jpg` | Soheil Tehranipour |
| `assets/testimonial-mohammad-maher.jpg` | Mohammad Maher |
| `assets/testimonial-mohammadreza-azhari.jpg` | MohammadReza Azhari |
| `assets/testimonial-masoud-kaviani.jpg` | Masoud Kaviani |

168×168 JPEG, ~12 KB each — 4× the 42px render size, so they stay sharp to 4×
DPR. All four sources happened to be square, so `object-fit: cover` is a 1:1
fit with no crop. **Check that if you replace one**: a portrait taller than it
is wide gets centre-cropped, and on a head-and-shoulders shot that cuts the
face. Crop square first, or set `object-position`.

```bash
sips -s format jpeg -s formatOptions 82 -Z 168 source.png --out assets/testimonial-name.jpg
```

`.tst-av` stacks the photo *on top of* the coloured initials disc, and
`avatarRef` hides the `<img>` on `error`, so a missing or misnamed file falls
back to initials rather than a broken image icon. Both states are verified —
which also means a typo'd filename fails silently, so check the avatar actually
renders after any rename.

`alt=""` is deliberate: the person's name sits next to the avatar as text, so
the photo is decorative and a screen reader repeating the name is noise.

## Never publish

`.gitignore` keeps these local. The repo is **public**, so keep it that way:

- `uploads/` — the content brief, with `[CONFIRM]` items, "do not mention"
  instructions, and mock-testimonial notes
- `DESIGN_HANDOFF.md`, `assets/MISSING-ASSETS.md` — internal notes
- `Style Directions.dc.html` — internal design exploration
- `legacy-portfolio.html` — the previous dark Three.js portfolio, kept for reference

## Content facts already settled (confirmed by Farhad, Aug 2026)

- Gitex recognition, and Medio's publicly-describable AI features: **confirmed**,
  the working-file `CONFIRM` badges were removed.
- **Zeero first-ride conversion is 8%** — an earlier draft said 30%+. If you see
  30% anywhere it is wrong.
- Testimonials on the home page are **real, with permission** — do not treat
  them as the placeholders the brief describes.
- **Current work (Farhad, Jan 2027): Behinto, plus advising Sharif's National AI Platform.** Circle One
  (Vendora, Medio) ended around Oct 2026 and Agrino is finished too. Write about all three in the past tense.
- Vendora has **no status section**: no launch stage or metrics exist for it.
- Farhad's GitHub username changed from `MHShariat` (his previous name,
  Mohammad Hossein) to `farhadshariatmadari`. Use the current name everywhere;
  the old `mhshariat.github.io` URL is dead.

## Conventions

Type: Space Grotesk (display), IBM Plex Sans (body), Vazirmatn (Persian). Ink `#0e121b`,
paper `#f6f7f9`, accent indigo `#5138e0` from the middle of the logo. Buttons are glass
capsules. No lowercase `//` labels, no mono captions, nothing under 16px. Copy is short and
plain, in sentence case, with no invented numbers. His title is **Product & Design Lead**.
