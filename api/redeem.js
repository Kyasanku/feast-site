// Shop redeem page for partner gift vouchers. One link for all shops: the shop's 4-digit PIN tells the database which shop is redeeming.
// Four wrong PINs lock the phone (a random id the page keeps) until head office unlocks it on the dashboard.
const sb = require("./_sb");
const ACT = {
  open: ["feast_shop_open", (b) => ({ p_pin: b.pin, p_ip: b.ip, p_dev: b.dev })],
  check: ["feast_shop_check", (b) => ({ p_pin: b.pin, p_ip: b.ip, p_dev: b.dev, p_code: b.code, p_name: b.name })],
  nostock: ["feast_shop_no_stock", (b) => ({ p_pin: b.pin, p_ip: b.ip, p_dev: b.dev, p_code: b.code, p_name: b.name })],
  redeem: ["feast_shop_redeem", (b) => ({ p_pin: b.pin, p_ip: b.ip, p_dev: b.dev, p_code: b.code, p_name: b.name })],
};
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
function ipOf(req) {
  const h = req.headers;
  return String(h["x-real-ip"] || h["x-vercel-forwarded-for"] || h["x-forwarded-for"] || "").split(",")[0].trim().slice(0, 64);
}
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const raw = sb.body(req), a = ACT[raw.action];
  if (!a) return res.status(400).json({ message: "Unknown action" });
  const b = { dev: str(raw.dev, 40), pin: str(raw.pin, 8), code: str(raw.code, 20), name: str(raw.name, 60), ip: ipOf(req) };
  // REDEEM_KEY (Vercel env var) proves the call comes from this site; the database refuses calls without it once it has seen it.
  const args = a[1](b); if (process.env.REDEEM_KEY) args.p_key = process.env.REDEEM_KEY;
  const r = await sb("rpc/" + a[0], { method: "POST", body: args });
  const err = r.ok ? r.data && r.data.error : (r.data && r.data.message) || "Something went wrong. Try again.";
  if (r.ok && r.data && r.data.tries_left) { const n = r.data.tries_left; return res.status(400).json({ message: "Wrong PIN. " + n + (n === 1 ? " try" : " tries") + " left." }); }
  if (!err) return res.status(200).json(r.data);
  if (err === "LOCKED") return res.status(423).json({ locked: true, message: "This phone is locked after 4 wrong PINs. Call 0764 727 337 to unlock it." });
  res.status(400).json({ message: err });
};
