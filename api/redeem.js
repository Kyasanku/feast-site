// Shop redeem page for partner gift vouchers. Each shop has its own link (token) and a 4-digit PIN; the database checks both on every call and locks the shop out after repeated wrong PINs.
const sb = require("./_sb");
const ACT = {
  name: ["feast_shop_name", (b) => ({ p_token: b.t })],
  open: ["feast_shop_open", (b) => ({ p_token: b.t, p_pin: b.pin })],
  check: ["feast_shop_check", (b) => ({ p_token: b.t, p_pin: b.pin, p_code: b.code })],
  redeem: ["feast_shop_redeem", (b) => ({ p_token: b.t, p_pin: b.pin, p_code: b.code, p_name: b.name })],
};
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const raw = sb.body(req), a = ACT[raw.action];
  if (!a) return res.status(400).json({ message: "Unknown action" });
  const b = { t: str(raw.t, 40), pin: str(raw.pin, 8), code: str(raw.code, 20), name: str(raw.name, 60) };
  const r = await sb("rpc/" + a[0], { method: "POST", body: a[1](b) });
  if (r.ok && r.data && r.data.error) return res.status(400).json({ message: r.data.error });
  if (r.ok) return res.status(200).json(r.data);
  res.status(400).json({ message: (r.data && r.data.message) || "Something went wrong. Try again." });
};
