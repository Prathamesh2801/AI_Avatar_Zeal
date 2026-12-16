# AI Photo Booth core — current event: Van Mela (International Herbal Fair Bhopal 2026)

A reusable AI photo booth. A guest picks a template, takes a photo, the booth
server face-swaps it onto the template, and the result appears on a TV with a
QR code. **The core is event-agnostic**: each event is a new `src/event/`
folder plus a hardware setup. Current event: Van Mela (wildlife theme), on a
**tablet or phone with its native camera, plus a TV at `#/tv`**; the PHP server
is on the LAN. The frontend↔backend contract is **`FRONTEND_OVERVIEW.md`**; the
server documents itself at its base URL.

Keep it that way: nothing brand-specific outside `src/event/`, and no
speculative "modes" — add a seam only when a real event needs it.

## Running

```bash
npm run dev      # vite --host; calls API_BASE_URL in src/config.js
npm run build    # → dist/, served by the backend with api/ next to it
npm run lint
node src/utils/coverCrop.check.js   # self-check for the capture crop maths
```

## Branching per event

- **`main`** = the generic core (flow, camera, API client, layout, docs) and
  the full history. Its `src/event/` holds the current example event
  (Van Mela) so main always runs.
- **One branch per event**, cut from main: `event/<client>-<year>`, e.g.
  `event/paddock-2026`. On it, change `src/event/` and `API_BASE_URL`.
- **Core upgrades go on main**, then reach events with
  `git checkout event/x && git merge main`.
- **Never merge an event branch into main** — it would pull one client's
  branding into the core. A fix made on an event branch goes to main with
  `git cherry-pick <commit>`.
- Merges stay quiet because the core never touches `src/event/` and events
  rarely touch anything else.

## Structure

```
src/
  event/            ← THE EVENT. A new event replaces this folder, nothing else.
    event.js        name, logos, all on-screen text, hardware settings
    theme.css       colours, font, background, .brand-strip accent
    templates.js    template ids (must exist on the backend) + preview images
    assets/         logo, partner logos, template previews
  config.js         API_BASE_URL (edit before build) and timeout
  api/booth.js      the server API — generate(), health(), watchJobs() (SSE)
  components/       PageShell (stage), BrandHeader (event logo centred +
                    partnerLogos top-right), TemplateShowcase (Start and TV:
                    cycles all templates), ProgressTrail, QrCode, PillButton,
                    NativeCamera, LiveCamera
  pages/            StartPage, GenderPage, TemplatePage, CameraPage, ResultPage, TvPage
  routes/           MainRoutes (hash router)
  hooks/            useAppFlags (?nodownload), useFlowNavigate (transitions)
  utils/            uploadJpeg, fullscreen, coverCrop (+ .check.js), saveImage
```

**Rule:** components and pages never contain a brand colour, logo or string.
Colours come from `theme.css` tokens (`bg-brand`, `text-brand-ink`,
`var(--color-brand-glow)` for glows); text from `event.text`.

## Flow

```
Tablet / phone
StartPage     /          attract · health check · Start (goes full screen)
GenderPage    /gender    Male or Female
TemplatePage  /template  that gender's templates, Next     state:{gender}
CameraPage    /camera    NativeCamera → preview → generate() + live progress
                                                state:{gender, templateId}
ResultPage    /result    portrait + QR · Next guest · Download
                                                state:{templateId, resultImage, viewUrl}

TV
TvPage        /tv        attract → processing → portrait + QR → attract
```

State travels **only in react-router `location.state`** — no store. Pages past
Start guard on the state they need and redirect to `/` when it's missing, so a
reload restarts the flow. `*` redirects to `/`. `createHashRouter` + Vite
`base: "./"` so the build runs from any folder; the router is created at module
scope; only StartPage is eager.

**Full screen** (`utils/fullscreen.js`) is asked for on Start and again on "Use
photo" (the native camera can end it). It never blocks or shows an error. Don't
call it from a tap that opens the camera: both need the same user gesture.

**TvPage** only watches `sse.php` (no id = latest request, switches by itself).
It is locked to `event.tvRatio`: 3:2 for the 12×8 ft LED wall, designed at
1920×1280. It returns to attract after `event.tvHoldSeconds`. Text must stay in the clear
middle of the background art; pictures may cover the animals.

## Server API (full spec: FRONTEND_OVERVIEW.md §5)

- **Base URL:** one constant, `API_BASE_URL` in `src/config.js`, edited by
  hand before `npm run build` — no .env files. Cross-origin, so the backend
  must send `Access-Control-Allow-Origin` — once — on API responses *and* image
  files. `"."` if the build is served from the server's own folder.
- The server builds `image_url`/`view_url` (the QR) from the host the request
  came in on, unless its `PUBLIC_BASE_URL` is set: use an address guests'
  phones can open, never `localhost`.
- `generate()` resolves `image_url` against the API base, so the backend may
  return an absolute or a relative URL.
- `POST generate.php` (multipart `template_id`, `photo`, `data`) →
  `{ ok:true, id, template_id, image_url, view_url }` or `{ ok:false, code, message }`.
- `GET health.php` → `{ ok:true, event, engine, templates }`. StartPage calls it
  on every visit and shows a red staff banner with `message` if not ok, or with
  the ids of app templates the server doesn't have.
- `GET sse.php` → Server-Sent Events, through `watchJobs()`. The job id is only
  known when generate replies, so the tablet sends a random `ref` in `data` and
  picks its own job out of the stream by it. The stream drives progress only;
  generate's reply decides success or failure.
- `src/api/booth.js` **never throws**: every call resolves to
  `{ ok:true, data }` or `{ ok:false, code, message }`. It adds `OFFLINE` and
  `TIMEOUT` itself. `message` is written for guests (server-side too) and shown
  as-is — API failures must always surface in the UI.
- `fetch`, not axios: one request type, native `FormData` and
  `AbortSignal.timeout`. Don't set `Content-Type` for FormData.
- Change the contract in FRONTEND_OVERVIEW.md and booth.js together.

## Hardware seams

| seam | where | webcam kiosk | tablet (now) |
|---|---|---|---|
| TV shape | `event.tvRatio` | – | `"3/2"` LED wall |
| screen shape | `event.stageRatio` | `"9/16"` | `null` (fill screen) |
| photo source | `PhotoSource` import in CameraPage | `LiveCamera` (getUserMedia) | `NativeCamera` (`<input capture="user">`) |
| walk-away reset | `event.idleSeconds` | `60` | `0` (off) |

**Photo source contract:** fills its parent, calls `onCapture(file)` with an
image `File`. CameraPage knows nothing else about it. A DSLR bridge would be
another component with the same prop.

## Layout: the stage and container units

`PageShell` (every page) renders the **stage**: full height, at
`event.stageRatio`, centred, a size container (`@container-[size]`).
Everything inside is sized in **`cqh`/`cqw`** (% of the stage), e.g.
`text-[3cqh]`. The layout is one picture that scales: 1080×1920 looks exactly
like 540×960, a landscape laptop shows it letterboxed, no breakpoints. Size new
UI in `cqh`/`cqw`, not `px`/`sm:`. `h-dvh`, not `h-screen`.

PageShell also owns the **idle reset**: no touch for `event.idleSeconds` →
`/`. Start passes `idle={false}`; CameraPage disables it while uploading.

## Page transitions

Every screen change goes through `useFlowNavigate()` (`hooks/`), which calls
React Router's `navigate(to, { viewTransition: true })` — the browser's View
Transitions API. All motion is CSS in `index.css` ("Page transitions"):

- the new screen wipes in on a diagonal (the hero stripe's slant); `back: true`
  mirrors it via `<html data-nav="back">`
- elements with the same `view-transition-name` on both screens morph:
  `brand-logo`/`partners` (hold still), `tpl-<id>` (selected card → camera),
  `portrait` (preview photo → result)
- the template card with no match rises in (`view-transition-class: card`)
- off under prefers-reduced-motion; browsers without the API switch instantly

Rules: routes use React Router `lazy` (not React.lazy/Suspense) so a
transition never captures a loading frame; elements that morph must not also
run their own framer-motion entrance animation; names must be unique per
screen. Guard redirects use plain `navigate` (no animation). Tune speed with
`--vt-duration`.

## Camera (NativeCamera.jsx, current)

- Works on plain http over the LAN. Opens by itself after Next/Retake while the
  tap still counts as a user gesture; the button is the fallback.
- `utils/uploadJpeg.js` re-encodes to a ≤2000px JPEG: it bakes in the EXIF
  rotation (PHP GD ignores it → sideways face), converts HEIC, and stays under
  the upload limit.
- No secure-context APIs on this path (`crypto.randomUUID`, wake lock…): the
  tablet is on http.

## Camera (LiveCamera.jsx, webcam kiosks — unused by this event)

- getUserMedia needs `https://` or `http://localhost`; on plain http over a LAN
  IP `navigator.mediaDevices` is missing and the screen says so.
- Feed is `object-cover` and mirrored; capture copies only the **visible**
  region (`utils/coverCrop.js`), mirrored, as JPEG — what the guest saw is
  what's sent.
- Call `video.play()` after setting `srcObject`; `autoPlay` alone failed
  (React doesn't reliably set `muted`).
- Tracks stop on unmount: CameraPage unmounts LiveCamera for the preview
  (camera light off) and remounts it on Retake. A `cancelled` flag stops a
  stream that resolves after unmount (StrictMode mounts twice).
- Preview blob URLs are revoked when replaced/unmounted.

## Download

`utils/saveImage.js` fetches the image into a blob, then `<a download>`
(desktop/Android) or the share sheet (iOS) — keep both paths; tablets may come
back. Cross-origin (dev, or a separately hosted backend) the image files need
`Access-Control-Allow-Origin`, or Download falls back to opening a tab. Hide Download with `?nodownload=1#/` (also `?kiosk=1`,
`?download=0`) — resolved once at load in `hooks/useAppFlags.js`, imported in
`main.jsx` *before* App because the hash router rewrites the hash. Don't
reorder.

## Printing (next step, not built)

A Print button on ResultPage (marked with a comment) + Chrome
`--kiosk-printing`, or a backend print endpoint — see FRONTEND_OVERVIEW.md §8.

## Assets

Brand art was extracted from `raw_docs/` (git-ignored) with PyMuPDF
(`import pymupdf`, user site-packages — run python *without* `-I`), logos at
4× from vector, black recoloured to white for the dark theme. App template
images are ~1100px JPG previews; full-resolution templates live on the server
only. Never ship source art.

Van Mela: the logo is cropped from `raw_docs/logo.jpeg` on its own marigold panel
(its dark lettering is unreadable on the green); `--color-brand` matches it.
Template previews are `assets/templates/<gender>/<id>.jpg` (720px, from
`raw_docs/Final Template`); the file name is the `template_id`. The two
forest backgrounds (portrait/landscape) were generated with Magnific. Fonts:
Yatra One (`headline` utility in theme.css; one weight, never bold/italic) and
Mukta, bundled via `@fontsource` (venue wifi may be offline).

## Conventions

- Plain JavaScript; JSDoc types on the API (`api/booth.js`, `event/templates.js`).
- Tailwind v4 via `@tailwindcss/vite`; config is CSS (`index.css` imports
  `event/theme.css`), no `tailwind.config.js`.
- framer-motion for animation, lucide-react for icons.
- Tap feedback uses `active:`, not `hover:`.
- ESLint needs `react/jsx-uses-vars`, or JSX-only imports (`motion`) read as unused.
- Initial JS chunk ~400 KB (130 KB gzip). If it jumps, check what got pulled
  into the eager path (StartPage and its imports).
