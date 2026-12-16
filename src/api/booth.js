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
 * POST generate.php  (multipart)  template_id, photo, data (JSON text)
 *  → 200 { ok: true, id, template_id, image_url, view_url }
 *  → 4xx/5xx { ok: false, code, message }
 *
 * `ref` travels in `data` and comes back in every progress event, which is how
 * this device recognises its own job in watchJobs: the server's id is only
 * known once generate has finished.
 *
 * @param {{ templateId: number, photo: File, ref: string }} args
 * @returns {Promise<Result>} on success `data.image_url` is an absolute URL
 */
export async function generate({ templateId, photo, ref }) {
  const body = new FormData();
  body.append("template_id", templateId);
  body.append("data", JSON.stringify({ ref }));
  body.append("photo", photo);
  const res = await request("generate.php", { method: "POST", body });
  // The backend may answer with an absolute URL or one relative to the API
  // base; resolving here means pages always get something an <img> can load.
  if (res.ok) res.data.image_url = absolute(res.data.image_url);
  return res;
}

/**
 * One request as the server reports it.
 * @typedef {{
 *   id: string, status: "processing"|"done"|"viewed"|"failed",
 *   step: string|null, progress: number, template_id: number|null,
 *   data: { ref?: string }|null, image_url: string|null, view_url: string|null,
 *   error?: { code: string, message: string },
 * }} Job
 */

/**
 * Follow the booth live: the latest request's state at once, then every change,
 * switching to each new request by itself.
 *
 * GET sse.php → text/event-stream, `status` events carrying a Job
 *
 * The server ends the stream every few minutes; EventSource reconnects on its
 * own, but gives up for good on an HTTP error, so that case is retried here.
 *
 * @param {{ onJob: (job: Job) => void, onConnection?: (online: boolean) => void }} handlers
 * @returns {() => void} stop watching
 */
export function watchJobs({ onJob, onConnection }) {
  let source;
  let retry;
  const open = () => {
    source = new EventSource(new URL("sse.php", API_BASE));
    source.onopen = () => onConnection?.(true);
    source.onerror = () => {
      onConnection?.(false);
      if (source.readyState === EventSource.CLOSED) retry = setTimeout(open, 3000);
    };
    source.addEventListener("status", (e) => {
      const job = JSON.parse(e.data);
      if (job.image_url) job.image_url = absolute(job.image_url);
      onJob(job);
    });
  };
  open();
  return () => {
    clearTimeout(retry);
    source.close();
  };
}

/**
 * Is the server (and its face-swap engine) ready?
 *
 * GET health.php → 200 { ok: true, event, engine: true, pipeline, templates: [101, …] }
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

const absolute = (url) => new URL(url, API_BASE).href;
const fail = (code, message) => ({ ok: false, code, message });
