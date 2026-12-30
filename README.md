# PUREFELT

Perfume store with a full admin panel. Built with Next.js, MongoDB and Tailwind CSS.

## Run it

1. Start MongoDB on this computer.
2. Copy `.env.example` to `.env.local` and fill it in.
3. Run:

```bash
npm install
npm run seed   # first time only: adds products, pages and the first admin
npm run dev    # http://localhost:3000
```

The admin panel is at `/admin`. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env.local`, then change the password under **Team & password**. Running the seed again does not overwrite your edits.

## Where to change things

| To change | Open in admin |
| --- | --- |
| Any text, image or video on a page | Text & images |
| Prices, stock, photos, notes | Products |
| Shipping, returns, privacy, FAQs | Policies & pages |
| Meta titles, sitemap address, Analytics, redirects | SEO |
| Contact details, delivery charge, COD | Settings |

To make a new piece of text or a new image editable, add a field to `src/lib/content-schema.js`. The editor builds itself from that file.

## Go live

1. Set `NEXT_PUBLIC_SITE_URL` in the server's environment, and the same address under **SEO → Website address**.
2. Add the Razorpay keys. In the Razorpay dashboard, add a webhook to `https://your-domain/api/razorpay/webhook` for `payment.captured` and `order.paid`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. Add the SMTP details so order and password emails can be sent.
4. Run `npm run build`, then `npm start`. MongoDB must be running during the build.

Uploads are stored in MongoDB, so a database backup (`mongodump --db purefelt`) covers everything.
