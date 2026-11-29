// Email sign-in for the admin screen (Supabase Auth). Accounts can only be created by @biyinzika.co.ug emails an admin has approved under Team. Passwords pass straight through to Supabase and are never stored here.
const sb = require("./_sb");
const msg = (d) => (d && (d.msg || d.error_description || d.message || d.error)) || "Something went wrong";
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const b = sb.body(req), a = b.action;
  const back = encodeURIComponent("https://" + (req.headers["x-forwarded-host"] || req.headers.host) + "/admin");
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  let r;
  if (a === "signup") {
    // Only company emails that an admin has already approved under Team may create an account.
    if (!/^[a-z0-9._%+-]+@biyinzika\.co\.ug$/.test(email)) return res.status(400).json({ message: "Use your @biyinzika.co.ug email." });
    const okd = await sb("rpc/feast_can_register", { method: "POST", body: { p_email: email } });
    if (!okd.ok || okd.data !== true) return res.status(403).json({ message: "This email hasn't been approved yet. Ask an admin to add you under Team." });
    r = await sb.auth("signup?redirect_to=" + back, { method: "POST", body: { email, password: b.password } });
  }
  else if (a === "login") r = await sb.auth("token?grant_type=password", { method: "POST", body: { email, password: b.password } });
  else if (a === "refresh") r = await sb.auth("token?grant_type=refresh_token", { method: "POST", body: { refresh_token: b.refresh_token } });
  else if (a === "recover") r = await sb.auth("recover?redirect_to=" + back, { method: "POST", body: { email } });
  else if (a === "setpass") { const t = sb.bearer(req); if (!t) return res.status(401).json({ message: "Sign in first" }); r = await sb.auth("user", { method: "PUT", body: { password: b.password }, token: t }); }
  else if (a === "logout") { const t = sb.bearer(req); if (t) await sb.auth("logout", { method: "POST", token: t }); return res.status(200).json({ ok: true }); }
  else return res.status(400).json({ message: "Unknown action" });
  if (!r.ok) return res.status(r.status === 429 ? 429 : 400).json({ message: msg(r.data) });
  const d = r.data || {};
  res.status(200).json({ access_token: d.access_token || null, refresh_token: d.refresh_token || null, expires_in: d.expires_in || null, email: (d.user && d.user.email) || d.email || email || null });
};
