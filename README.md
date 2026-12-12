# Hotshotus: complete website

One site, hosted on Vercel:

| Address | File | What it is | 
|---|---|---|
| `/` | `index.html` | Marketing homepage (pricing, FAQ) |
| `/board` | `board.html` | The load board app: map, accounts, posting, requests |
| `/terms` `/privacy` `/contact` | `terms.html` etc. | Legal and contact pages |
| `/api/...` | `api/*.js` | Stripe checkout, billing portal, webhook |

Squarespace is no longer needed for the site. You can keep it only as your domain registrar.

## Step 1: fill in your details (2 files)
1. **`site.js`**: set your business name, email, state, county and mailing address. These fill every [BRACKET] on the legal and contact pages.
2. **`board.html`**: find the `CFG` block near the top and set `supabaseUrl` and `anonKey` (Supabase > Project Settings > API). Make the `priceDriver` and `priceBroker` text match your Stripe prices. Set `samples:false` when you go live.

## Step 2: Supabase
Run `supabase/schema.sql` in SQL Editor. Then Authentication > URL Configuration: set Site URL to `https://hotshotus.com` and add `https://hotshotus.com/board` as a redirect URL.

## Step 3: Stripe
Create a monthly Driver price and a monthly Broker price. Turn on the Customer portal. Add a webhook to `https://hotshotus.com/api/webhook` for `customer.subscription.created`, `.updated` and `.deleted`. Start in test mode (card 4242 4242 4242 4242).

## Step 4: Vercel
1. Upload this whole folder to a GitHub repository, then import it in Vercel.
2. Add the variables from `.env.example` (`SITE_URL` is `https://hotshotus.com`; add the Stripe webhook secret after creating the webhook).
3. Deploy. Test on the `.vercel.app` address first.
4. Add `hotshotus.com` under Vercel > Settings > Domains and follow the DNS steps. Since your domain is at Squarespace, those DNS records are edited in Squarespace > Domains > DNS Settings.

## Before taking real money
Have an attorney review the Terms and Privacy pages. Switch Stripe to live keys and recreate the webhook in live mode. Verify brokers (MC/DOT) before they can post. Replace the simple map and distance math with a routing service if you want any city.
