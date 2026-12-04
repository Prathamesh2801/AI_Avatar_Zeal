# AI Photo Booth — Publicis Paddock

Guest taps **Start Experience**, picks a driver template, takes a photo on the
live camera, and gets back an AI F1 driver portrait to download (print comes
later).

- **How the app works / how to rebrand:** `CLAUDE.md`
- **For the backend team (flow + API contract):** `FRONTEND_OVERVIEW.md`

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint
npm run build      # → dist/
```

The backend address is `API_BASE_URL` in `src/config.js`:
- development: the backend on your network, e.g. `http://192.168.0.88/booth/api`
  (the backend must send CORS headers — FRONTEND_OVERVIEW.md §6)
- before `npm run build`: change it to the production URL, or `"api"` if the
  backend serves the app itself.

## New event

Replace the `src/event/` folder — text and settings (`event.js`), colours and
font (`theme.css`), templates (`templates.js`) and images (`assets/`). Put the
matching full-size templates on the backend under the same ids.
Nothing else changes.

## Branches

- `main` — the generic booth core. Core improvements go here.
- `event/<client>-<year>` — one branch per event, made from `main`
  (current: `event/paddock-2026`). Change `src/event/` and `API_BASE_URL` there.

```bash
git checkout -b event/acme-2027 main      # start a new event
git checkout event/acme-2027 && git merge main   # bring core upgrades into it
git checkout main && git cherry-pick <commit>    # move a fix made on an event to main
```

Never merge an event branch into `main`.

## Run on the kiosk (Windows, portrait 1080×1920)

1. The backend runs on the kiosk PC (FRONTEND_OVERVIEW.md §7).
2. `npm run build` and copy `dist/*` into the backend's web root, with the API at `api/` next to `index.html`.
3. Check `http://localhost/api/health.php` says `"ok": true`.
4. Launch Chrome full-screen:

   ```
   "C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk --app=http://localhost/
   ```

   Allow the camera once (Chrome remembers it for localhost), or add
   `--use-fake-ui-for-media-stream` to skip the prompt. Exit with `Alt+F4`.

If the server isn't ready, the start screen shows a red banner.

## Settings (`src/event/event.js`)

| setting | default | meaning |
|---|---|---|
| `stageRatio` | `"9/16"` | layout shape; `null` = fill any screen (tablet) |
| `idleSeconds` | `60` | return to start after no touch; `0` = off |
| `countdownSeconds` | `3` | countdown before the photo |
| `text.*` | — | every string on screen |
