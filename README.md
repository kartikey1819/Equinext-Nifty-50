# Equinext Strategies

A wealth-management platform that packages curated **baskets of stocks** (smallcase-style) into browsable products, each with a full investment thesis, transparent weights and complete stock fundamentals.

Built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma**, with a **Python scraper** for stock fundamentals.

---

## ✨ Features

- **Landing page** — branded hero, featured baskets, "how it works", CTAs.
- **Baskets catalogue** (`/baskets`) — all products, filterable by category.
- **Basket detail** (`/baskets/[slug]`) — thesis, methodology, constituents table with weights, sector allocation, performance metrics, and an interest-capture form.
- **Stock universe** (`/stocks`) — searchable, sortable, sector-filterable table of all covered stocks.
- **Stock detail** (`/stocks/[symbol]`) — full fundamentals (P/E, ROE, ROCE, market cap, dividend yield, returns…) and which baskets the stock appears in.
- **About / Contact** — company story, process, and lead form.
- **Admin panel** (`/admin`) — password-gated. Create new baskets (pick constituents + weights) and view captured leads.
- **Lead capture API** — interest enquiries saved to the database.
- **Python scraper** — pulls fundamentals from screener.in (with graceful fallback to seed data).

## 🧱 Tech stack

| Layer    | Choice                                  |
|----------|-----------------------------------------|
| Frontend | Next.js 15 App Router, React 19, Tailwind |
| Backend  | Next.js Route Handlers (API)            |
| ORM / DB | Prisma · **SQLite** (dev) → **PostgreSQL** (prod) |
| Scraper  | Python 3 · requests + BeautifulSoup     |

---

## 🚀 Getting started

```bash
# 1. Install JS deps (already done)
npm install

# 2. Create the database + Prisma client
npm run db:push          # creates dev.db (SQLite) from the schema
npx prisma generate

# 3. Seed sample data (25 stocks, 5 baskets, categories)
npm run db:seed

# 4. Run the dev server
npm run dev              # http://localhost:3000
```

### Useful scripts

| Command            | What it does                                        |
|--------------------|-----------------------------------------------------|
| `npm run dev`      | Start the dev server                                |
| `npm run build`    | Production build (also type-checks)                 |
| `npm start`        | Run the production build                            |
| `npm run db:seed`  | (Re)seed the database                               |
| `npm run db:reset` | Drop + recreate + reseed                            |
| `npm run db:studio`| Open Prisma Studio (visual DB browser)              |
| `npm run scrape`   | Run the Python scraper (writes `scraper/data/stocks.json`) |

---

## 🕷️ Scraping stock data

The seed ships with realistic baseline fundamentals so the site works out of the box.
To refresh with live data from **screener.in**:

```bash
pip install -r scraper/requirements.txt
npm run scrape                 # or: python scraper/scraper.py TCS INFY HDFCBANK
npm run db:seed                # re-seed; scraped values merge over the baseline
```

The scraper writes `scraper/data/stocks.json`; the seed merges those records on top of
the baseline by symbol. If a site blocks the request, the symbol is skipped and the
baseline value is used — the website always has data.

> ⚠️ **Note on data sources:** screener.in / rupeevest may rate-limit or restrict
> scraping in their Terms of Service, and some data sits behind a login. Use responsibly,
> cache aggressively, and prefer an official/licensed market-data API for production.

---

## 🛢️ Switching to PostgreSQL for production

1. In `prisma/schema.prisma`, change the datasource provider:
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
2. Set `DATABASE_URL` in `.env` to your Postgres connection string (e.g. Neon / Vercel Postgres):
   ```
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/equinext?sslmode=require"
   ```
3. Run `npx prisma db push && npm run db:seed`.

Deploy to **Vercel** (recommended for Next.js): push to a Git repo, import into Vercel,
add the `DATABASE_URL` and `ADMIN_PASSWORD` env vars. `npm run build` runs `prisma generate`.

---

## 🔐 Admin

Visit `/admin` and enter the password from `.env` (`ADMIN_PASSWORD`, default `equinext-admin`).
From there you can create baskets (with constituent stocks + weights) and view leads.

> The admin gate is a simple shared-secret check for the demo. **Replace it with real
> authentication** (e.g. NextAuth) before going to production.

---

## 📁 Project structure

```
prisma/
  schema.prisma         # Stock, Basket, BasketConstituent, Category, Lead
  seed.ts               # baseline dataset + merge of scraped data
scraper/
  scraper.py            # screener.in fundamentals scraper
  requirements.txt
src/
  app/
    page.tsx            # home
    baskets/            # list + [slug] detail
    stocks/             # list + [symbol] detail
    about/ contact/ admin/
    api/leads/          # lead capture
    api/admin/          # auth-gated leads + basket creation
  components/           # Navbar, Footer, BasketCard, StockTable, LeadForm, AdminDashboard…
  lib/                  # prisma client, queries, formatters, auth
```

---

## ⚖️ Disclaimer

This platform is for **informational purposes only** and does not constitute investment
advice. Performance figures shown are illustrative/representative. Investments in securities
are subject to market risk. Consult a SEBI-registered advisor before investing.
