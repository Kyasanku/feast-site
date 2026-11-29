Bring Home the Feast - shop finder (feast.pearlchicken.com)

PUT IT LIVE (one time, about 2 minutes)
1. Open Terminal and run:
     cd "$HOME/Desktop/Festive Actions/feast-site" && npx vercel --prod
2. When asked: scope = Nam Inc, link to existing project = No, project name = pearl-feast, directory = ./ (press Enter for the rest).
3. Open <address>/admin and sign in. To give a colleague access: add their @biyinzika.co.ug email under Team, then they choose Create account on the same page.
4. In Vercel > pearl-feast > Settings > Domains add feast.pearlchicken.com, and give the DNS record Vercel shows to whoever manages pearlchicken.com.

To update the site later: change the files and run the same command again.

WHAT IS HERE
index.html   the page customers see
admin.html   /admin - results per shop, switch shops on/off, edit and add shops, manage admins (email sign-in)
api/         small server functions that talk to the company database (Supabase project "Retail Audit", tables feast_shops, feast_events, feast_admins)
feast.mp4, hero.jpg, logo.png, bpul.png, wa.png   media

TRACKING LINKS
Post a different link on each platform so results split by source:
  feast.pearlchicken.com/?src=tiktok   ?src=facebook   ?src=instagram   ?src=x   ?src=whatsapp   ?src=poster
