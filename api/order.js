// Public voucher orders paid by mobile money.
//   GET  /api/order?config=1   -> where to pay and whether sales are open
//   GET  /api/order?o=<token>  -> the order's status, and its vouchers once the payment is confirmed
//   POST /api/order            -> place an order after paying
const sb = require("./_sb"), season = require("./_season");
const PRICE = 13800, NAME = "Biyinzika Poultry International Limited";
const text = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "");
const qty = (v) => { const n = parseInt(v, 10); return n >= 0 && n <= 100 ? n : 0; };
const tag = (v) => (typeof v === "string" && v ? v.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || null : null);
async function config() {
  const r = await sb("feast_settings?select=key,value&key=in.(momo_mtn,momo_airtel)");
  const set = {}; (r.ok && Array.isArray(r.data) ? r.data : []).forEach((x) => { set[x.key] = x.value || ""; });
  return { open: !!(set.momo_mtn || set.momo_airtel), mtn: set.momo_mtn || "", airtel: set.momo_airtel || "", name: NAME, names: { mtn: "BIYINZIKA POULTRY", airtel: "BIYINZIKA POULTRY KAWEMPE DC" }, price: PRICE };
}
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") {
    const q = req.query || {};
    if (q.config) {
      const c = await config();
      // Campaign over: sales closed, and the merchant codes are no longer handed out so nobody pays for a voucher we will not issue.
      if (season.over()) Object.assign(c, { open: false, ended: true, mtn: "", airtel: "" });
      return res.status(200).json(Object.assign(c, { now: Date.now() }));
    }
    const token = typeof q.o === "string" && /^[a-f0-9]{32}$/.test(q.o) ? q.o : null;
    if (!token) return res.status(404).json({ found: false });
    const r = await sb("rpc/feast_order_status", { method: "POST", body: { p_token: token } });
    if (!r.ok || !r.data) return res.status(502).json({ message: "We could not load this order. Please try again." });
    return res.status(r.data.found ? 200 : 404).json(r.data);
  }
  if (req.method !== "POST") return res.status(405).end();
  const b = sb.body(req);
  if (b.website) return res.status(200).json({ ok: true, token: null }); // filled only by bots
  const test = b.test === true, cfg = await config();
  if (!cfg.open && !test) return res.status(403).json({ message: "Voucher sales are not open yet." });
  if (season.shut() && !test) return res.status(403).json({ message: "Gift voucher sales closed on 31 December. If you have already paid, call 0741 445 826 with your transaction ID." });
  const buyer = text(b.buyer, 80), message = text(b.message, 120), sender = text(b.sender, 15);
  const oneName = (v) => text(v, 30);
  let phone = text(b.phone, 24).replace(/[^0-9+]/g, "");
  if (/^0[0-9]{9}$/.test(phone)) phone = "+256" + phone.slice(1);
  const q1 = qty(b.qty_1kg), q2 = qty(b.qty_2kg), q3 = qty(b.qty_3kg);
  const network = b.network === "airtel" ? "airtel" : "mtn";
  let payer = text(b.payer_phone, 24).replace(/[^0-9+]/g, "");
  if (/^0[0-9]{9}$/.test(payer)) payer = "+256" + payer.slice(1);
  const txn = text(b.txn_id, 40).replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  if (q1 + q2 + q3 < 1) return res.status(400).json({ message: "Choose at least one voucher" });
  if (buyer.length < 2) return res.status(400).json({ message: "Add your name" });
  if (!/^\+?[0-9]{9,15}$/.test(phone)) return res.status(400).json({ message: "Check the phone number" });
  if (!/^\+?[0-9]{9,15}$/.test(payer)) return res.status(400).json({ message: "Check the phone number you paid from" });
  if (!/^[A-Z0-9]{6,24}$/.test(txn)) return res.status(400).json({ message: "Check the transaction ID from your payment message" });
  // One entry per voucher, in order: all 1 kg, then 2 kg, then 3 kg. Each has a name and, if set, its own message.
  let list = Array.isArray(b.recipients) ? b.recipients.slice(0, 300).map((x) => ({
    kg: [1, 2, 3].indexOf(parseInt(x && x.kg, 10)) > -1 ? parseInt(x.kg, 10) : 0,
    name: oneName(x && x.name), message: text(x && x.message, 120) })) : [];
  const counts = [0, 0, 0, 0]; list.forEach((x) => { counts[x.kg]++; });
  if (list.length && (counts[0] || counts[1] !== q1 || counts[2] !== q2 || counts[3] !== q3)) return res.status(400).json({ message: "Add a name for each voucher again, then try once more." });
  if (list.length && list.some((x) => !x.name)) return res.status(400).json({ message: "Add a name for each voucher." });
  if (!list.length && b.recipient) list = null;
  const single = list && list.length === 1 ? list[0] : null;
  const recipient = single ? single.name : (!list ? oneName(b.recipient) : "");
  const r = await sb("rpc/feast_order_create_v3", { method: "POST", body: {
    p_buyer: buyer, p_phone: phone, p_payer_phone: payer, p_qty_1kg: q1, p_qty_2kg: q2, p_qty_3kg: q3, p_network: network, p_txn_id: txn,
    p_recipient: recipient || null, p_message: (single && single.message) || message || null, p_sender: sender || null,
    p_recipients: list && list.length > 1 ? list : null,
    p_source: tag(b.source), p_session: tag(b.session), p_test: test } });
  if (r.ok && typeof r.data === "string") return res.status(200).json({ ok: true, token: r.data });
  const m = (r.data && r.data.message) || "";
  if (/already been used/i.test(m)) return res.status(409).json({ message: "This transaction ID has already been used. Check the ID in your payment message, or call 0741 445 826 if you need help." });
  if (/do not match/i.test(m)) return res.status(400).json({ message: "Add a name for each voucher again, then try once more." });
  if (/Too many/i.test(m)) return res.status(429).json({ message: "You already have orders waiting for confirmation. We will confirm them shortly." });
  res.status(502).json({ message: "We could not save your order. Please try again." });
};
