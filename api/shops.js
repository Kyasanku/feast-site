const sb = require("./_sb");
module.exports = async (req, res) => {
  const r = await sb("feast_shops?select=id,name,lat,lng,phone,pin_confirmed&active=eq.true&order=name");
  if (!r.ok) return res.status(502).json({ error: "unavailable" });
  // Short cache so a shop switched off in the dashboard disappears within about a minute.
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=30");
  res.status(200).json(r.data);
};
