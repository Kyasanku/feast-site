const sb = require("./_sb"), season = require("./_season");
module.exports = async (req, res) => {
  const [r, st] = await Promise.all([
    sb("feast_shops?select=id,name,lat,lng,phone,pin_confirmed&active=eq.true&order=name"),
    sb("feast_settings?select=key,value&key=in.(price_whole,price_fillet)")
  ]);
  if (!r.ok) return res.status(502).json({ error: "unavailable" });
  const set = {}; (st.ok && st.data ? st.data : []).forEach((x) => { set[x.key] = x.value; });
  // Short cache so dashboard changes (a shop switched off, a changed price) show within about a minute.
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=30");
  const price = (k, d) => { const n = parseInt(set[k], 10); return n >= 1000 && n <= 200000 ? n : d; };
  // Shop prices move week to week outside the campaign, so none are published once the offer ends.
  res.status(200).json({ shops: r.data, now: Date.now(), prices: season.over() ? null : { whole: price("price_whole", 10500), fillet: price("price_fillet", 17000) } });
};
