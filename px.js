/* Meta Pixel for Facebook, Instagram and WhatsApp Status ads.
   Paste the Pixel ID from Meta Events Manager below. While it is empty nothing loads.
   Loaded on the shop finder, /gift and /bulk only. Never on /order (its link opens the buyer's vouchers) or /admin.
   TikTok is tracked through ?src=tiktok links and the site's own Results, since TikTok Promote has no pixel. */
(function () {
  var META_PIXEL_ID = "1795729505891175";

  var live = /^(feast\.pearlchicken\.com|feast-site[\w-]*\.vercel\.app)$/.test(location.hostname);
  var test = /[?&]test=1\b/.test(location.search);
  var on = live && !test && /^\d{10,20}$/.test(META_PIXEL_ID);

  window.px = function (event, params) {
    if (!on || !window.fbq) return;
    var std = ["ViewContent", "Lead", "Contact", "FindLocation", "InitiateCheckout", "Purchase"];
    try { window.fbq(std.indexOf(event) > -1 ? "track" : "trackCustom", event, params || {}); } catch (e) {}
  };
  if (!on) return;

  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", META_PIXEL_ID);
  fbq("track", "PageView");
  var page = location.pathname.replace(/\/$/, "") || "/";
  if (page === "/gift") fbq("track", "ViewContent", { content_name: "gift_voucher" });
  if (page === "/bulk") fbq("track", "ViewContent", { content_name: "bulk_catering" });
})();
