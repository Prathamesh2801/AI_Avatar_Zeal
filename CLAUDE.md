# AI Photo Booth core — current event: Publicis Paddock

A reusable AI photo booth. A guest picks a template, takes a photo, the booth
server face-swaps it onto the template and adds the event frame, and the app
shows the result. **The core is event-agnostic**: each event is a new
`src/event/` folder plus a hardware setup. Current event: Publicis Paddock on a
**9:16 portrait kiosk with a webcam**; the PHP server and this app both run on
the kiosk PC (localhost). The frontend↔backend contract, written for the
backend team, is **`FRONTEND_OVERVIEW.md`**.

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
  (Paddock) so main always runs.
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
  api/booth.js      the server API — generate(), health() — via fetch
  components/       PageShell (stage), BrandHeader (event logo centred +
                    partnerLogos top-right), TemplateShowcase (start hero:
                    cycles all templates with a stripe wipe), PillButton,
                    LiveCamera
  pages/            StartPage, TemplatePage, CameraPage, ResultPage
  routes/           MainRoutes (hash router)
  hooks/            useAppFlags (?nodownload), useFlowNavigate (transitions)
  utils/            coverCrop (+ .check.js), saveImage
```

**Rule:** components and pages never contain a brand colour, logo or string.
Colours come from `theme.css` tokens (`bg-brand`, `text-brand-ink`,
`var(--color-brand-glow)` for glows); text from `event.text`.

## Flow

```
StartPage     /          attract screen · health check · "Start Experience"
TemplatePage  /template  pick a template, Next          state:{templateId}
CameraPage    /camera    LiveCamera → 3-2-1 → preview → generate()
ResultPage    /result    image_url · Download · Start over   state:{templateId, resultImage}
```

State travels **only in react-router `location.state`** — no store. Pages past
Start guard on the state they need and redirect to `/` when it's missing, so a
reload restarts the flow. `*` redirects to `/`. `createHashRouter` + Vite
`base: "./"` so the build runs from any folder (web root or `/booth/`); the
router is created at module scope; only StartPage is eager.

## Server API (full spec: FRONTEND_OVERVIEW.md §5)

- **Base URL:** one constant, `API_BASE_URL` in `src/config.js`, edited by
  hand before `npm run build` — no .env files.
  - Dev: the backend's LAN address, e.g. `http://192.168.0.88/booth/api`.
    Cross-origin, so the backend must send `Access-Control-Allow-Origin` —
    once — on API responses *and* image files.
  - Prod: the production URL, or `"api"` when the backend serves the build
    itself (same origin, no CORS).
- `generate()` resolves `image_url` against the API base, so the backend may
  return an absolute or a relative URL.
- `POST api/generate.php` (multipart `template_id`, `photo`) →
  `{ ok:true, id, template_id, image_url }` or `{ ok:false, code, message }`.
- `GET api/health.php` → `{ ok:true, event, engine, templates }`. StartPage
  calls it on every visit and shows a red staff banner with `message` if not ok.
- `src/api/booth.js` **never throws**: every call resolves to
  `{ ok:true, data }` or `{ ok:false, code, message }`. It adds `OFFLINE` and
  `TIMEOUT` itself. `message` is written for guests (server-side too) and shown
  as-is — API failures must always surface in the UI.
- `fetch`, not axios: one request type, native `FormData` and
  `AbortSignal.timeout`. Don't set `Content-Type` for FormData.
- Change the contract in FRONTEND_OVERVIEW.md and booth.js together.

## Hardware seams

| seam | where | kiosk (now) | tablet |
|---|---|---|---|
| screen shape | `event.stageRatio` | `"9/16"` | `null` (fill screen) |
| photo source | `components/LiveCamera.jsx` | webcam via getUserMedia | a component using `<input type="file" capture="user">` |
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
  `brand-logo`/`partners` (hold still), `tpl-<id>` (hero → card → camera),
  `portrait` (preview photo → result)
- the template card with no match rises in (`view-transition-class: card`)
- off under prefers-reduced-motion; browsers without the API switch instantly

Rules: routes use React Router `lazy` (not React.lazy/Suspense) so a
transition never captures a loading frame; elements that morph must not also
run their own framer-motion entrance animation; names must be unique per
screen. Guard redirects use plain `navigate` (no animation). Tune speed with
`--vt-duration`.

## Camera (LiveCamera.jsx)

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

Palette (Publicis Paddock jacket file): orange `#F04E23`, gold `#BB975F`,
black; background `#0A0A0E` and Poppins from the decks, bundled via
`@fontsource/poppins` (venue wifi may be offline).

## Conventions

- Plain JavaScript; JSDoc types on the API (`api/booth.js`, `event/templates.js`).
- Tailwind v4 via `@tailwindcss/vite`; config is CSS (`index.css` imports
  `event/theme.css`), no `tailwind.config.js`.
- framer-motion for animation, lucide-react for icons.
- Tap feedback uses `active:`, not `hover:`.
- ESLint needs `react/jsx-uses-vars`, or JSX-only imports (`motion`) read as unused.
- Initial JS chunk ~400 KB (130 KB gzip). If it jumps, check what got pulled
  into the eager path (StartPage and its imports).
