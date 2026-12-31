Bring Home the Feast - shop finder (feast.pearlchicken.com)

PUT IT LIVE (one time, about 2 minutes)
1. Open Terminal and run:
     cd "$HOME/Desktop/Festive Actions/feast-site" && npx vercel --prod
2. When asked: scope = Nam Inc, link to existing project = No, project name = pearl-feast, directory = ./ (press Enter for the rest).
3. Open <address>/admin and sign in. To give a colleague access: add their @biyinzika.co.ug email under Team, then they choose Create account on the same page.
4. In Vercel > pearl-feast > Settings > Domains add feast.pearlchicken.com, and give the DNS record Vercel shows to whoever manages pearlchicken.com.

To update the site later: change the files and run the same command again.

WHAT IS HERE
index.html   the shop finder customers see
gift.html    /gift - buy gift vouchers with Mobile Money (companies buying for staff use this too; /vouchers now redirects here)
bulk.html    /bulk - caterers, restaurants, hotels and events request a callback for orders of 100 kg and above
order.html   /order - the buyer's page where their vouchers appear once payment is confirmed
season.js    the date the campaign ends. From midnight on 31 December 2026 (Kampala) the site is the shop finder only: prices, gifting and bulk requests switch off, redeeming stays open. The server uses the same date in api/_season.js. Add ?preview=after to a page to see it early
px.js        Meta Pixel. Paste the Pixel ID at the top to switch it on
admin.html   /admin - results per shop, gift orders, bulk requests, redeem vouchers, switch shops on/off, edit and add shops, manage admins (email sign-in)
api/         small server functions that talk to the company database (Supabase project "Retail Audit", tables feast_shops, feast_events, feast_admins)
feast.mp4, hero.jpg, logo.png, bpul.png, wa.png   media

TRACKING LINKS
Post a different link on each platform so results split by source. The same ?src= works on every page:
  feast.pearlchicken.com/?src=tiktok      (shop finder)
  feast.pearlchicken.com/gift?src=tiktok  (gift vouchers)
  feast.pearlchicken.com/bulk?src=tiktok  (bulk and catering)
The Campaign tab in /admin makes these links for you.

META PIXEL EVENTS (Facebook, Instagram, WhatsApp Status ads)
  Shop finder: PageView, FindLocation when a shop is shown, Contact on call, WhatsApp or directions
  /gift: ViewContent, InitiateCheckout on Continue to payment, Purchase (value in UGX) when the transaction ID is sent
  /bulk: ViewContent, Lead when a callback request is sent, Contact when someone taps the phone number
TikTok Promote has no pixel, so TikTok is measured with ?src=tiktok links in Results.
