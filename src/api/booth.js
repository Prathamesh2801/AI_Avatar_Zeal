import { API_BASE, API_TIMEOUT_MS } from "../config";

/**
 * The booth server API. The contract is in FRONTEND_OVERVIEW.md §5; keep the
 * two in step.
 *
 * Every call resolves (never throws) to one shape, so pages handle success and
 * failure the same way:
 *
 * @typedef {{ ok: true, data: any } | { ok: false, code: string, message: string }} Result
 */

/**
 * Turn a photo into the final portrait.
 *
 * POST api/generate.php  (multipart)  template_id, photo
 *  → 200 { ok: true, id, template_id, image_url }
 *  → 4xx/5xx { ok: false, code, message }
 *
 * @param {{ templateId: number, photo: File }} args
 * @returns {Promise<Result>} on success `data.image_url` is an absolute URL
 */
export async function generate({ templateId, photo }) {
  const body = new FormData();
  body.append("template_id", templateId);
  body.append("photo", photo);
  const res = await request("generate.php", { method: "POST", body });
  // The backend may answer with an absolute URL or one relative to the API
  // base; resolving here means pages always get something an <img> can load.
  if (res.ok) res.data.image_url = new URL(res.data.image_url, API_BASE).href;
  return res;
}

/**
 * Is the server (and its face-swap engine) ready?
 *
 * GET api/health.php → 200 { ok: true, event, engine: true, templates: [101, …] }
 *
 * @returns {Promise<Result>}
 */
export function health() {
  return request("health.php", { timeout: 5000 });
}

// One place for fetch, timeouts and error wording. Don't set Content-Type for
// FormData — the browser adds it with the multipart boundary.
async function request(path, { timeout = API_TIMEOUT_MS, ...init } = {}) {
  let res;
  try {
    res = await fetch(new URL(path, API_BASE), {
      ...init,
      signal: AbortSignal.timeout(timeout),
    });
  } catch (err) {
    return err.name === "TimeoutError"
      ? fail("TIMEOUT", "The server took too long to respond. Please try again.")
      : fail("OFFLINE", "Can't reach the booth server. Is it running?");
  }

  const json = await res.json().catch(() => null);
  if (!json) return fail("BAD_RESPONSE", `Unexpected server reply (HTTP ${res.status}).`);
  if (!res.ok || json.ok !== true) {
    return fail(json.code || "SERVER_ERROR", json.message || `Server error (HTTP ${res.status}).`);
  }
  return { ok: true, data: json };
}

const fail = (code, message) => ({ ok: false, code, message });
