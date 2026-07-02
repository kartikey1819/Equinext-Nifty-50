import Link from "next/link";
import { notFound } from "next/navigation";
import { getStockBySymbol } from "@/lib/queries";
import {
  formatINR,
  formatCrores,
  formatNumber,
  formatPercent,
  returnClass,
} from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const stock = await getStockBySymbol(symbol);
  if (!stock) return { title: "Stock not found" };
  return { title: `${stock.symbol} — ${stock.name}`, description: stock.about ?? undefined };
}

export default async function StockDetailPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  const stock = await getStockBySymbol(symbol);
  if (!stock) notFound();

  const fundamentals: { label: string; value: string }[] = [
    { label: "Market Cap", value: formatCrores(stock.marketCap) },
    { label: "P/E Ratio", value: formatNumber(stock.peRatio) },
    { label: "P/B Ratio", value: formatNumber(stock.pbRatio) },
    { label: "EPS (TTM)", value: stock.eps != null ? formatINR(stock.eps) : "—" },
    { label: "Book Value", value: stock.bookValue != null ? formatINR(stock.bookValue) : "—" },
    { label: "Face Value", value: stock.faceValue != null ? formatINR(stock.faceValue) : "—" },
    { label: "Dividend Yield", value: formatPercent(stock.dividendYield) },
    { label: "ROE", value: formatPercent(stock.roe) },
    { label: "ROCE", value: formatPercent(stock.roce) },
    { label: "Debt / Equity", value: formatNumber(stock.debtToEquity) },
    { label: "Promoter Holding", value: formatPercent(stock.promoterHold) },
    { label: "52W High", value: formatINR(stock.high52w) },
    { label: "52W Low", value: formatINR(stock.low52w) },
  ];

  return (
    <div className="container-page py-10">
      <nav className="text-sm text-gray-400">
        <Link href="/stocks" className="hover:text-brand-600">Stocks</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-600">{stock.symbol}</span>
      </nav>

      {/* Header */}
      <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge bg-gray-100 text-gray-600 ring-gray-500/20">{stock.exchange}</span>
            {stock.sector && (
              <span className="badge bg-brand-50 text-brand-700 ring-brand-600/20">{stock.sector}</span>
            )}
            <span className="badge bg-gray-100 text-gray-500 ring-gray-500/20">
              Source: {stock.source}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {stock.name}
          </h1>
          <p className="mt-1 text-gray-500">
            {stock.symbol} · {stock.industry ?? stock.sector}
          </p>
        </div>
        <div className="text-right">
          <p className="stat-label">Current price</p>
          <p className="text-3xl font-bold text-ink">{formatINR(stock.currentPrice)}</p>
        </div>
      </div>

      {/* Returns strip */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        <ReturnBox label="1Y return" value={stock.return1y} />
        <ReturnBox label="3Y return" value={stock.return3y} />
        <ReturnBox label="5Y return" value={stock.return5y} />
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-12">
          {/* About */}
          {stock.about && (
            <section>
              <h2 className="text-xl font-bold text-ink">About {stock.name}</h2>
              <p className="mt-3 leading-relaxed text-gray-600">{stock.about}</p>
            </section>
          )}

          {/* Fundamentals grid */}
          <section>
            <h2 className="text-xl font-bold text-ink">Key fundamentals</h2>
            <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-gray-100 bg-gray-100 sm:grid-cols-3">
              {fundamentals.map((f) => (
                <div key={f.label} className="bg-white p-4">
                  <p className="stat-label">{f.label}</p>
                  <p className="mt-1 text-base font-semibold text-ink">{f.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-400">
              Fundamental data {stock.source === "seed" ? "is representative sample data" : `scraped from ${stock.source}`}.
              Last updated {new Date(stock.updatedAt).toLocaleDateString("en-IN")}.
            </p>
          </section>
        </div>

        {/* Sidebar: which baskets */}
        <aside className="lg:col-span-1">
          <div className="card sticky top-24 p-6">
            <h3 className="text-lg font-bold text-ink">Featured in baskets</h3>
            {stock.constituents.length === 0 ? (
              <p className="mt-3 text-sm text-gray-500">Not currently part of any basket.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {stock.constituents.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/baskets/${c.basket.slug}`}
                      className="flex items-center justify-between rounded-lg border border-gray-100 p-3 transition hover:border-brand-200 hover:bg-brand-50/40"
                    >
                      <span className="text-sm font-medium text-ink">{c.basket.name}</span>
                      <span className="text-sm font-semibold text-brand-600">{formatPercent(c.weight, 0)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function ReturnBox({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="card p-4">
      <p className="stat-label">{label}</p>
      <p className={`mt-1 text-xl font-bold ${returnClass(value)}`}>{formatPercent(value)}</p>
    </div>
  );
}
