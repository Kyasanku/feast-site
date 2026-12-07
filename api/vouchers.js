// Staff voucher requests from /vouchers. The database works out the total itself; nothing is paid here.
const sb = require("./_sb");
const text = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "");
const qty = (v) => { const n = parseInt(v, 10); return n >= 0 && n <= 5000 ? n : 0; };
const tag = (v) => (typeof v === "string" && v ? v.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || null : null);
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const b = sb.body(req);
  if (b.website) return res.status(200).json({ ok: true }); // filled only by bots
  const company = text(b.company, 120), contact = text(b.contact, 80), email = text(b.email, 120), note = text(b.note, 500);
  let phone = text(b.phone, 24).replace(/[^0-9+]/g, "");
  if (/^0[0-9]{9}$/.test(phone)) phone = "+256" + phone.slice(1);
  const q1 = qty(b.qty_1kg), q2 = qty(b.qty_2kg), q3 = qty(b.qty_3kg);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(b.needed_by || "") ? b.needed_by : null;
  if (company.length < 2) return res.status(400).json({ message: "Add your company name" });
  if (contact.length < 2) return res.status(400).json({ message: "Add your name" });
  if (!/^\+?[0-9]{9,15}$/.test(phone)) return res.status(400).json({ message: "Check the phone number" });
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ message: "Check the email address" });
  if (q1 + q2 + q3 < 1) return res.status(400).json({ message: "Choose at least one voucher" });
  const r = await sb("rpc/feast_voucher_request", { method: "POST", body: {
    p_company: company, p_contact: contact, p_phone: phone, p_email: email || null,
    p_qty_1kg: q1, p_qty_2kg: q2, p_qty_3kg: q3, p_needed_by: day, p_note: note || null,
    p_source: tag(b.source), p_session: tag(b.session) } });
  if (r.ok) return res.status(200).json({ ok: true });
  const many = r.data && /Too many/i.test(r.data.message || "");
  res.status(many ? 429 : 502).json({ message: many ? "We already have your requests from today. We will call you." : "We could not save your request. Please try again." });
};
