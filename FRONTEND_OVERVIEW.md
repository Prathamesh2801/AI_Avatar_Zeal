# AI Photo Booth — frontend overview 

What the frontend is, how an event flows through it, and exactly what it sends
to and expects from the backend. How the backend is built is up to you — this
document only fixes the **contract** (§5) and the **environment** (§6–7) the
frontend needs.

The frontend code that talks to you is one file: `src/api/booth.js`. If the
contract changes, that file and §5 change together.

---

## 1. What it is

A reusable AI photo booth. A guest picks a template (e.g. a male or female F1
driver poster), takes a photo, and gets back a portrait with their face on the
template, framed with the event branding — to download now and print later.

The same app is reused across events: each event is a rebrand (logos, colours,
text, templates), not new code. Current event: **Van Mela**, on a **tablet or
phone using its native camera, plus a TV** (`#/tv`) that shows live progress,
the finished portrait and its QR code.

Tech: React 19 + Vite, Tailwind CSS v4, plain JavaScript, `fetch` for HTTP.
The build is a static site (HTML/JS/CSS/images) — no Node server in production.

---

## 2. The guest flow

```
TABLET  Start → 1. Male/Female → 2. Template → 3. Native camera → preview → Use photo → 4. Result
           GET health                                       POST generate
                                                            GET sse (progress)
TV      attract ──────────────────────────────► live progress ──► portrait + QR (view_url)
           GET sse, connected all day
```

On failure the guest stays on the preview and sees your `message` with **Try
again** / **Retake**; the TV shows it too, then returns to its attract screen.

---

## 3. Frontend architecture

```
src/
  event/            ← everything event-specific; a new event replaces this folder
    event.js        name, logos, all on-screen text, kiosk settings
    theme.css       colours, font, background
    templates.js    template ids + preview images   ← ids must match the backend
    assets/         logos, template previews (small JPGs, not print files)
  config.js         API_BASE_URL (backend address, set before each build) and timeout
  api/booth.js      the only file that calls the backend: generate(), health()
  components/       PageShell (screen frame + idle reset), LiveCamera (webcam),
                    BrandHeader, TemplateShowcase, PillButton
  pages/            StartPage, TemplatePage, CameraPage, ResultPage
  utils/            coverCrop (photo crop maths), saveImage (download)
```

Points that matter to the backend:

- **One API module.** All requests go through `src/api/booth.js`. Every call
  resolves to `{ ok: true, data }` or `{ ok: false, code, message }` — the
  same shape you return (§5), so your `message` reaches the screen unchanged.
- **Templates live in two places, joined by id.** The app has small preview
  images and the list of ids (`src/event/templates.js`); the backend has the
  full-resolution template art under the same ids. Current ids: **101–110**
  (male), **201–210** (female). Convention: male 1xx, female 2xx.
- **The photo is already prepared.** The app re-encodes the camera photo as an
  upright JPEG of at most 2000 px, usually well under 2 MB.
- **No state survives a reload.** The app keeps nothing between guests; the
  backend's `id` is the only record of a session.

---

## 4. Event lifecycle (what changes per event)

| change | frontend | backend |
|---|---|---|
| branding, text, colours | `src/event/` | — |
| templates | preview images + ids in `src/event/templates.js` | full-size art under the same ids |
| event frame/logos on the print | — | your compositing step |
| backend address | `API_BASE_URL` in `src/config.js` (§6) | — |

Agree on the template ids and the **print size** before artwork is made: the
templates should be exported at the print aspect ratio (e.g. 6×4 in = 3:2), and
the app's preview images should be the same aspect so the guest picks what
they'll get. (The current sample art is ≈1.37:1 and needs re-exporting once
the print size is fixed.)

---

## 5. API contract

Base URL: `API_BASE_URL` in `src/config.js` (§6). Endpoints are relative to it:
`{BASE}/generate.php`, `{BASE}/health.php`.

**Every response is JSON** (`Content-Type: application/json`) in one of two
shapes:

```jsonc
// success — HTTP 200
{ "ok": true, ...fields }

// failure — HTTP 4xx/5xx
{ "ok": false, "code": "NO_FACE", "message": "Guest-readable sentence." }
```

- `message` is **shown on the kiosk as-is** — write it for a guest, not a
  developer. Keep technical detail in your logs.
- `code` is a stable machine-readable string (UPPER_SNAKE_CASE).
- A non-JSON reply (e.g. a PHP warning printed before the JSON) breaks the
  response — the app then shows "Unexpected server reply (HTTP …)".

### 5.1 `POST {BASE}/generate.php`

Request — `multipart/form-data`, exactly these fields:

| field | type | notes |
|---|---|---|
| `template_id` | integer as text, e.g. `101` | one of the ids in `src/event/templates.js` |
| `photo` | file, `image/jpeg`, name `capture.jpg` | up to ~2 MB; accept up to ~10 MB to be safe |
| `data` | JSON text, `{"ref":"…"}` | a random tag; must come back unchanged as `data` in the `sse.php` events |

No custom headers are sent.

Success — `200`:

```json
{
  "ok": true,
  "id": "20261204-153012-a1b2c3",
  "template_id": 101,
  "image_url": "http://192.168.0.88/booth/media/final/20261204-153012-a1b2c3.jpg",
  "view_url": "http://192.168.0.88/booth/view.php?id=20261204-153012-a1b2c3"
}
```

| field | required | meaning |
|---|---|---|
| `image_url` | **yes** | the final, framed, print-ready portrait. Shown in an `<img>` and downloaded as a file — the **same file** will be printed later. **Absolute URL preferred.** A relative URL is resolved against the API base URL like a link: with base `http://host/booth/api/`, `../media/x.jpg` → `http://host/booth/media/x.jpg`, but `media/x.jpg` → `http://host/booth/api/media/x.jpg` |
| `view_url` | **yes** | the guest's page for this result; the TV and the tablet turn it into the QR code, so guests' phones must be able to open it (in the `sse.php` record too) |
| `id` | recommended | your identifier for this guest's result (logs, reprints) |
| `template_id` | optional | echo of the request |

The app waits up to **120 s**, then shows a timeout message. Aim well under
that; the guest is watching a loading screen.

Failures — the app shows `message`; `code` values the app expects:

| HTTP | `code` | when |
|---|---|---|
| 400 | `BAD_REQUEST` | missing/invalid field |
| 404 | `UNKNOWN_TEMPLATE` | no template for that id |
| 413 | `TOO_LARGE` | photo too big |
| 415 | `BAD_IMAGE` | photo can't be decoded |
| 422 | `NO_FACE` | no face found in the photo — the most common guest-facing error |
| 422 | `MULTIPLE_FACES` | optional, if you only allow one person |
| 503 | `ENGINE_DOWN` | the AI step isn't available |
| 500 | `ENGINE_FAILED` / `SERVER_ERROR` | anything else |

Add codes freely — the app displays any `message`; `code` is not branched on
today, so new codes need no frontend change.

Example messages that read well on the kiosk:
- NO_FACE — "We couldn't see a face. Look at the camera and try again."
- ENGINE_DOWN — "The booth is warming up. Please try again in a moment."
- anything else — "Something went wrong. Please try again."

### 5.2 `GET {BASE}/health.php`

Called each time the start screen appears (5 s timeout). Used by event staff,
not guests: if it isn't ok, a red banner shows your `message`.

```json
{ "ok": true, "event": "publicis-paddock", "engine": true, "templates": [101, 201] }
```

Failure, e.g. `503`:

```json
{ "ok": false, "code": "ENGINE_DOWN", "message": "Face-swap engine is not running." }
```

Report `ok: false` for anything that would make `generate` fail for every
guest (AI step down, output folder not writable, no templates). `templates` is
compared with the app's own list: ids missing on the server are named in the
staff banner. `event` and `engine` are for humans checking setup.

The frontend also produces two codes itself, without reaching you:
`OFFLINE` (no connection) and `TIMEOUT`.

### 5.3 `GET {BASE}/sse.php`

Server-Sent Events, called without an id: the latest request's state at once,
then every change, switching to new requests by itself. The app listens for
`status` events, whose data is the request's record, and reads:

| field | used for |
|---|---|
| `id` | telling requests apart |
| `status` | `processing`, `done`, `viewed` (QR was opened), `failed` |
| `step`, `progress` | the loading screens; step names are worded in `event.text.steps` |
| `template_id` | the artwork shown on the TV while processing |
| `data.ref` | the tablet finding its own request |
| `image_url`, `view_url` | the portrait and QR code on the TV |
| `error.message` | shown on the TV when `failed` |

---

## 6. Development setup — base URL and CORS

During development the app runs on the developer's machine at
`http://localhost:5173` (Vite) and calls the backend wherever it runs — e.g. on
your machine on the LAN.

**Frontend side:** one line in `src/config.js`:

```js
export const API_BASE_URL = "http://192.168.0.88/booth/api";
```

**Backend side — CORS is required in development**, because the page
(`localhost:5173`) and the API are different origins:

1. On **API responses** (`generate.php`, `health.php`, *including error
   responses*):
   ```
   Access-Control-Allow-Origin: *
   ```
   (or the exact dev origin, e.g. `http://localhost:5173`).
2. On the **result image files** (`image_url`) as well. Showing the image in an
   `<img>` works without it, but **Download** fetches the image as a file, and
   the browser blocks that without the header. Symptom: Download opens the
   image in a new tab instead of saving it.
3. **Send each header once.** If both the web server config (e.g. `.htaccess`)
   and the script set it, the browser sees it twice and rejects the response
   with a CORS error even though the request succeeded — this happened on a
   previous event.

No preflight (`OPTIONS`) is needed: the app only sends `GET` and multipart
`POST` without custom headers, which browsers send directly. (If you later add
an auth header, handle `OPTIONS` and `Access-Control-Allow-Headers`.)

Check headers with:

```bash
curl -si http://<host>/booth/api/health.php | grep -i access-control
curl -sI http://<host>/booth/media/final/<file>.jpg | grep -i access-control
```

**Camera note:** browsers only allow the webcam on `https://` or `localhost`.
That's why the app always runs on `localhost`, while the backend can be at any
plain-http LAN address.

---

## 7. Production (at the event)

The intended setup is **one kiosk PC** running the backend, which also serves
the built frontend:

```
Chrome --kiosk ──► http://localhost/            → the frontend (static files)
                   http://localhost/api/…       → your endpoints
                   http://localhost/media/…     → result images (or any path you return)
```

- Frontend build: `npm run build` → `dist/` (static files with relative paths;
  works at the web root or in a subfolder). Copy it into your web root.
- Before the build, `API_BASE_URL` is set to the production address. When the
  backend serves the app itself it is simply `"api"` — the API is then expected
  at **`api/` next to `index.html`** (`/api/generate.php` at the web root, or
  `/booth/api/generate.php` in a subfolder).
- Same origin → **no CORS needed** in production, and the camera works on
  `localhost`. Nothing depends on the venue's wifi.
- If the backend lives elsewhere, `API_BASE_URL` is its full URL; then the §6 CORS rules apply in
  production too.

---

## 8. Coming later

- **Printing.** The plan is to print the same `image_url` file the guest saw,
  either from the browser (Chrome `--kiosk-printing`, no backend change) or via
  a new backend endpoint (e.g. `POST print.php { id }`) if the printer needs
  exact size/colour control. To decide when the printer is chosen.
- **Other hardware.** The same frontend can run on a tablet or with a DSLR;
  only the app's photo source changes. The contract above stays the same.

---

## 9. Checklist for a new event

- [ ] Template ids agreed and present on both sides
- [ ] Print size agreed; template art exported at that aspect
- [ ] `generate` returns `image_url` for a test photo; `NO_FACE` for a photo without a face
- [ ] `health` returns `ok: true` (and `false` when the AI step is stopped)
- [ ] Dev: CORS header present once on API responses and image files
- [ ] Prod: frontend `dist/` served with the API at `api/` next to it
