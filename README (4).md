# Global Teen Builders – Supporter Certificates

Cloudflare Pages + Functions + D1 (database) + R2 (photos).

## Setup (ek baar)
1. Ye folder GitHub repo mein push karo.
2. Terminal mein:
   ```
   npm i -g wrangler
   wrangler login
   wrangler d1 create gtb-certs          # output ka database_id wrangler.toml mein paste karo
   wrangler d1 execute gtb-certs --remote --file=schema.sql
   wrangler r2 bucket create gtb-uploads
   ```
3. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git → apna repo chuno.
   Build command: *(khaali)* · Output directory: `public`
4. Pages project → Settings → Variables and Secrets → **ADMIN_PASSWORD** naam se ek *Secret* add karo (strong password).
   Agar bindings na dikhein to Settings → Bindings mein D1 = `DB` aur R2 = `BUCKET` manually add karo.
5. Redeploy. Admin panel: `https://your-site.pages.dev/admin`
   (Admin email: globalteenbuilders.offical@gmail.com)

## Local test
`cp .dev.vars.example .dev.vars` → `wrangler d1 execute gtb-certs --local --file=schema.sql` → `wrangler pages dev public`
