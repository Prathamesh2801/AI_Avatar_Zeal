// The booth server's folder. Edit by hand before `npm run build`.
// "." works when the build is served from that same folder.
export const API_BASE_URL = "https://vaan.mela.theeventpics.com/API";

export const API_TIMEOUT_MS = 120_000;

export const API_BASE = new URL(
  API_BASE_URL.replace(/\/*$/, "/"),
  window.location.href,
);
