// The booth server's folder. Edit by hand before `npm run build`.
// "." works when the build is served from that same folder.
export const API_BASE_URL = "http://192.168.1.88/ministack/Vaan_Mela_MP";

export const API_TIMEOUT_MS = 120_000;

export const API_BASE = new URL(
  API_BASE_URL.replace(/\/*$/, "/"),
  window.location.href,
);
