# Dev Satya Events and Manpower

Next.js App Router website for a Vadodara-based event staffing business. The homepage uses a React Three Fiber hall and a scroll-linked GSAP camera. The scene renders on demand, uses a lower-cost material path on compact devices, and shows an architectural poster for reduced motion or unavailable WebGL. The interactive event gallery supports drag, filters, keyboard controls, and fullscreen viewing. See [the design review](DESIGN-REVIEW.md) for the audit and reference study. The site includes an enquiry wizard, adult recruitment and opportunity applications, a gallery, service coverage and an administrator dashboard.

## Local preview

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The public pages work without credentials. Forms require a database and server-side rate-limit secret before they can accept submissions.

## Database and sign-in

1. Copy [.env.example](.env.example) to .env.local. Set SITE_URL to the exact public origin, including the scheme.
2. Apply [db/001_init.sql](db/001_init.sql) to PostgreSQL or Supabase using the database owner. Set DATABASE_URL to the server-only application connection string. Use TLS for hosted PostgreSQL. For a transaction-mode pooler, use the connection option supported by your host and set DATABASE_POOL_MODE=transaction.
3. Set RATE_LIMIT_SECRET to a random server-only secret. If running behind a trusted ingress, configure TRUSTED_CLIENT_IP_HEADER with a header the ingress overwrites for every request. Otherwise the per-number rate limit applies. Schedule periodic removal of old rate limit rows.
4. For admin access, configure SUPABASE_URL and SUPABASE_ANON_KEY, provision administrator users in Supabase Auth, and put their comma-separated user UUIDs in ADMIN_USER_IDS. Use [Supabase Auth settings](https://supabase.com/docs/guides/auth/passwords) to restrict sign-up and set account protections. Open /admin and sign in.
5. Configure verified phone, WhatsApp, email, Instagram, map link and hours. WhatsApp expects a country code followed by digits. Published admin settings can override the contact environment values.

The app connects to the database on the server. The migration enables RLS and grants no public table access. Never put database, authentication or rate-limit secrets in public environment variables. Admin sessions use an HTTP-only cookie and authorized user IDs are checked server-side on protected reads and writes. Host production traffic over HTTPS.

## Content and publication

The public offerings use the configured service list. Publishing services in the dashboard replaces the initial catalogue with the published entries. Opportunity filters use the city, event category, role, date and availability fields. Publish an opportunity with a local date in YYYY-MM-DD format. Closed and past opportunities are excluded.

Use the Gallery dashboard to publish image or video URLs with descriptions and a captions URL for video where available. The bundled event photography is generated and illustrative. The original JPEG is preserved. Testimonials appear only after a testimonial containing a quote is published. Review the draft privacy and terms copy against the business’s actual practices before publication.

The Gujarat outline is derived from [Natural Earth public-domain boundary data](https://www.naturalearthdata.com/about/terms-of-use/). The custom motion and component designs take inspiration from [Tenfo](https://tenfo.design/studio/), [ReactDrops](https://reactdrops.dev/components), [Animmaster Lib](https://animmasterlib.dev/), [Aceternity UI](https://ui.aceternity.com/), [Skiper UI](https://skiper-ui.com/) and [React Bits](https://www.reactbits.dev/).

## Build and deploy

```sh
npm run check
npm run build
npm start
```

Deploy to a Next.js-compatible Node.js host. Apply the migration and set production environment variables before opening submissions. Check both submission paths with a test record, sign in with an allowed account, verify the records and export, then close a test opportunity and confirm its application link no longer accepts submissions.

## Instagram and website assistant

Set INSTAGRAM_ACCESS_TOKEN on the server to connect the site's gallery to the authorized devsatya_events professional account. The token needs Instagram Login media access. The gallery also accepts event photos published through the existing admin. Without a token it links to the Instagram profile.

Set OPENAI_API_KEY in .env.local for the AI assistant. OPENAI_ASSISTANT_MODEL defaults to gpt-5-mini. The chat offers guided answers when AI is unavailable. The server caps model calls per process. Set project spending limits and ingress limits before public deployment.
