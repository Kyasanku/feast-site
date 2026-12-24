const sb = require("./_sb");
const EVENTS = ["visit","locate_tap","locate_failed","nearest_shown","search_open","search_no_match","shop_picked","area_picked","call","whatsapp","directions","hq_call","hq_whatsapp"];
const GIFT = ["visit","start","pay"];
const PRODUCTS = ["whole","fillet","wholesale"];
const clean = (v, n) => (typeof v === "string" && v ? v.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, n) || null : null);
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = sb.body(req);
  // the gift page's own steps, kept apart from the shop finder's numbers
  if (GIFT.indexOf(b.gift) > -1) {
    await sb("feast_gift_steps", { method: "POST", headers: { Prefer: "return=minimal" }, body: { step: b.gift, source: clean(b.source, 40), session: clean(b.session, 40) } });
    return res.status(204).end();
  }
  if (EVENTS.indexOf(b.event) < 0) return res.status(400).end();
  await sb("feast_events", { method: "POST", headers: { Prefer: "return=minimal" },
    body: { event: b.event, shop_id: clean(b.shop_id, 40), product: PRODUCTS.indexOf(b.product) > -1 ? b.product : null, source: clean(b.source, 40), session: clean(b.session, 40) } });
  res.status(204).end();
};
