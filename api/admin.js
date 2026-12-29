// Admin actions. Every call carries the signed-in user's token; the database checks it against the admin list.
const sb = require("./_sb");
const FNS = ["feast_admin_me","feast_admin_shops","feast_admin_save_shop","feast_admin_set_active","feast_admin_stats","feast_admin_team","feast_admin_add","feast_admin_set_access","feast_admin_set_setting","feast_admin_bulk_requests","feast_admin_set_bulk_status","feast_admin_update_bulk","feast_admin_vouchers","feast_admin_check_voucher","feast_admin_redeem_voucher","feast_admin_orders","feast_admin_confirm_order","feast_admin_reject_order","feast_admin_set_name","feast_admin_partner_create","feast_admin_partner_list","feast_admin_partner_set_to","feast_admin_partner_set_print","feast_admin_partner_void","feast_admin_shop_keys","feast_admin_shop_set_pin","feast_admin_shop_set_given","feast_admin_partner_set_sent","feast_admin_recon","feast_admin_set_role","feast_admin_partner_waiting","feast_admin_partner_set_followed","feast_admin_locked","feast_admin_unlock","feast_admin_stock","feast_admin_stock_save","feast_admin_stock_note","feast_admin_oversight","feast_admin_gift_funnel","feast_admin_gift_recon","feast_admin_gift_match","feast_admin_gift_report_clear"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const token = sb.bearer(req);
  if (!token) return res.status(401).json({ message: "Sign in first" });
  const b = sb.body(req);
  if (FNS.indexOf(b.fn) < 0) return res.status(400).json({ message: "Unknown action" });
  const r = await sb("rpc/" + b.fn, { method: "POST", body: b.args || {}, token });
  if (r.ok) return res.status(200).json(r.data);
  const expired = r.status === 401 || (r.data && /JWT|token/i.test(r.data.message || ""));
  res.status(expired ? 401 : 400).json({ message: expired ? "Session expired" : (r.data && r.data.message) || "Request failed" });
};
