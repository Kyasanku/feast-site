// Shared Supabase caller. The publishable (browser-safe) key stays on the server; override with Vercel env vars if needed.
const URL_ = process.env.SUPABASE_URL || "https://pxmquycksjfkidrlejhn.supabase.co";
const KEY = process.env.SUPABASE_KEY || "sb_publishable_sf8LJFr_gaubj_25JYo1RA_Dnqny7JU";
async function call(base, path, opts) {
  opts = opts || {};
  const headers = Object.assign({ apikey: KEY, Authorization: "Bearer " + (opts.token || KEY), "Content-Type": "application/json" }, opts.headers || {});
  const r = await fetch(URL_ + base + path, { method: opts.method || "GET", headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const text = await r.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch (e) {}
  return { ok: r.ok, status: r.status, data };
}
const sb = (path, opts) => call("/rest/v1/", path, opts);
sb.auth = (path, opts) => call("/auth/v1/", path, opts);
sb.body = (req) => { let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } } return b || {}; };
sb.bearer = (req) => { const h = req.headers.authorization || ""; return /^Bearer\s+[\w.-]+$/.test(h) ? h.replace(/^Bearer\s+/, "") : null; };
module.exports = sb;
