// Bulk and catering callback requests from /bulk. No prices are shown or stored here; the team calls back to negotiate.
const sb = require("./_sb"), season = require("./_season");
const text = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "");
const tag = (v) => (typeof v === "string" && v ? v.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || null : null);
const TYPES = ["caterer", "restaurant", "hotel", "event", "reseller", "other"];
const BANDS = ["100-250", "250-500", "500-1000", "1000+"];
const PRODUCTS = ["whole", "fillet", "other"];
const SIZES = ["0.9-1.19", "1.2-1.49", "1.5-1.99", "other"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const b = sb.body(req);
  if (b.website) return res.status(200).json({ ok: true }); // filled only by bots
  if (season.shut()) return res.status(403).json({ message: "Bulk requests closed on 31 December. Call 0741 445 826 and we will help you." });
  const business = text(b.business, 120), contact = text(b.contact, 80), area = text(b.area, 80), note = text(b.note, 500);
  let phone = text(b.phone, 24).replace(/[^0-9+]/g, "");
  if (/^0[0-9]{9}$/.test(phone)) phone = "+256" + phone.slice(1);
  const type = TYPES.indexOf(b.business_type) > -1 ? b.business_type : null;
  const band = BANDS.indexOf(b.kg_band) > -1 ? b.kg_band : null;
  const products = Array.isArray(b.products) ? b.products.filter((p, i, a) => PRODUCTS.indexOf(p) > -1 && a.indexOf(p) === i) : [];
  const other = type === "other" ? text(b.business_other, 80) : "";
  const size = products.indexOf("whole") > -1 && SIZES.indexOf(b.bird_size) > -1 ? b.bird_size : null;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(b.needed_by || "") ? b.needed_by : null;
  if (!type) return res.status(400).json({ message: "Tell us what kind of business you are" });
  if (type === "other" && other.length < 2) return res.status(400).json({ message: "Tell us what kind of business you are" });
  if (!band) return res.status(400).json({ message: "Choose roughly how much you need" });
  if (business.length < 2) return res.status(400).json({ message: "Add your business name" });
  if (contact.length < 2) return res.status(400).json({ message: "Add your name" });
  if (!/^\+?[0-9]{9,15}$/.test(phone)) return res.status(400).json({ message: "Check the phone number" });
  if (area.length < 2) return res.status(400).json({ message: "Tell us where you are based" });
  if (!products.length) return res.status(400).json({ message: "Choose the products you need" });
  if (products.indexOf("whole") > -1 && !size) return res.status(400).json({ message: "Choose a size range for the whole chicken" });
  const r = await sb("rpc/feast_bulk_request_v2", { method: "POST", body: {
    p_business: business, p_contact: contact, p_phone: phone, p_business_type: type, p_business_other: other || null, p_area: area,
    p_kg_band: band, p_products: products, p_bird_size: size, p_needed_by: day, p_note: note || null,
    p_source: tag(b.source), p_session: tag(b.session) } });
  if (r.ok) return res.status(200).json({ ok: true });
  const many = r.data && /Too many/i.test(r.data.message || "");
  res.status(many ? 429 : 502).json({ message: many ? "We already have your request from today. We will call you." : "We could not save your request. Please try again." });
};
