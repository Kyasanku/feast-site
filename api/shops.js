const sb = require("./_sb");
module.exports = async (req, res) => {
  const [r, st] = await Promise.all([
    sb("feast_shops?select=id,name,lat,lng,phone,pin_confirmed&active=eq.true&order=name"),
    sb("feast_settings?select=key,value")
  ]);
  if (!r.ok) return res.status(502).json({ error: "unavailable" });
  const set = {}; (st.ok && st.data ? st.data : []).forEach((x) => { set[x.key] = x.value; });
  // Short cache so dashboard changes (a shop switched off, a new wholesale number) show within about a minute.
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=30");
  res.status(200).json({ shops: r.data, wholesale: { call: set.wholesale_phone || "", wa: set.wholesale_whatsapp || "" } });
};
