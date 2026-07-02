import Link from "next/link";
import { notFound } from "next/navigation";
import { getBasketBySlug } from "@/lib/queries";
import { LeadForm } from "@/components/LeadForm";
import { ConstituentsPanel } from "@/components/ConstituentsPanel";
import { formatPercent, formatINR, returnClass, riskClass } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const basket = await getBasketBySlug(slug);
  if (!basket) return { title: "Basket not found" };
  return { title: basket.name, description: basket.description };
}

export default async function BasketDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const basket = await getBasketBySlug(slug);
  if (!basket) notFound();

  // Sector allocation
  const sectorMap = new Map<string, number>();
  for (const c of basket.constituents) {
    const s = c.stock.sector ?? "Other";
    sectorMap.set(s, (sectorMap.get(s) ?? 0) + c.weight);
  }
  const sectors = [...sectorMap.entries()].sort((a, b) => b[1] - a[1]);
  const totalWeight = basket.constituents.reduce((sum, c) => sum + c.weight, 0);

  return (
    <div className="container-page py-10">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400">
        <Link href="/baskets" className="hover:text-brand-600">Baskets</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-600">{basket.name}</span>
      </nav>

      {/* Header */}
      <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            {basket.category && (
              <span className="badge bg-brand-50 text-brand-700 ring-brand-600/20">
                {basket.category.name}
              </span>
            )}
            <span className={`badge ${riskClass(basket.riskLevel)}`}>{basket.riskLevel} risk</span>
            <span className="badge bg-gray-100 text-gray-600 ring-gray-500/20">
              Rebalanced {basket.rebalance}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {basket.name}
          </h1>
          {basket.tagline && <p className="mt-2 text-lg text-brand-700">{basket.tagline}</p>}
          <p className="mt-4 text-gray-600">{basket.description}</p>
        </div>

        {/* Quick invest card */}
        <div className="card w-full shrink-0 p-6 lg:w-80">
          <p className="stat-label">Minimum investment</p>
          <p className="text-2xl font-bold text-ink">{formatINR(basket.minInvestment, { compact: true })}</p>
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
            <Metric label="CAGR" value={formatPercent(basket.cagr)} cls={returnClass(basket.cagr)} />
            <Metric label="Volatility" value={formatPercent(basket.volatility)} />
            <Metric label="1Y return" value={formatPercent(basket.return1y)} cls={returnClass(basket.return1y)} />
            <Metric label="3Y return" value={formatPercent(basket.return3y)} cls={returnClass(basket.return3y)} />
          </div>
          <a href="#invest" className="btn-primary mt-5 w-full py-3">Express interest</a>
        </div>
      </div>

      {/* Performance strip */}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatBox label="Constituents" value={String(basket.constituents.length)} />
        <StatBox label="Sectors" value={String(sectors.length)} />
        <StatBox label="CAGR (since incep.)" value={formatPercent(basket.cagr)} cls={returnClass(basket.cagr)} />
        <StatBox label="3Y return" value={formatPercent(basket.return3y)} cls={returnClass(basket.return3y)} />
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-3">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-12">
          {/* Thesis */}
          {basket.longDescription && (
            <section>
              <h2 className="text-xl font-bold text-ink">Investment thesis</h2>
              <p className="mt-3 leading-relaxed text-gray-600">{basket.longDescription}</p>
            </section>
          )}

          {/* Methodology */}
          {basket.rationale && (
            <section>
              <h2 className="text-xl font-bold text-ink">Methodology &amp; rationale</h2>
              <p className="mt-3 leading-relaxed text-gray-600">{basket.rationale}</p>
            </section>
          )}

          {/* Constituents (tabbed: holdings table + "why these stocks") */}
          <ConstituentsPanel
            totalWeight={totalWeight}
            constituents={basket.constituents.map((c) => ({
              id: c.id,
              symbol: c.stock.symbol,
              name: c.stock.name,
              weight: c.weight,
              reason: c.reason,
              currentPrice: c.stock.currentPrice,
              peRatio: c.stock.peRatio,
              roe: c.stock.roe,
              return1y: c.stock.return1y,
            }))}
          />

          {/* Sector allocation */}
          <section>
            <h2 className="text-xl font-bold text-ink">Sector allocation</h2>
            <div className="mt-4 space-y-3">
              {sectors.map(([sector, weight]) => (
                <div key={sector}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-ink">{sector}</span>
                    <span className="text-gray-500">{formatPercent(weight, 0)}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600" style={{ width: `${weight}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: invest form */}
        <aside id="invest" className="lg:col-span-1">
          <div className="card sticky top-24 p-6">
            <h3 className="text-lg font-bold text-ink">Interested in {basket.name}?</h3>
            <p className="mt-1 text-sm text-gray-500">
              Leave your details and the Equinext team will help you get started.
            </p>
            <div className="mt-5">
              <LeadForm basketId={basket.id} basketName={basket.name} compact />
            </div>
          </div>
        </aside>
      </div>

      {/* Disclaimer */}
      <p className="mt-12 rounded-xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-600/20">
        <strong>Disclaimer:</strong> The performance figures shown are illustrative and based on
        model-portfolio backtests / representative data. They do not represent actual returns and
        are not a guarantee of future performance. Investments in securities are subject to market
        risk. This is not investment advice. Please consult a SEBI-registered advisor before investing.
      </p>
    </div>
  );
}

function Metric({ label, value, cls = "text-ink" }: { label: string; value: string; cls?: string }) {
  return (
    <div>
      <p className="stat-label">{label}</p>
      <p className={`stat-value ${cls}`}>{value}</p>
    </div>
  );
}

function StatBox({ label, value, cls = "text-ink" }: { label: string; value: string; cls?: string }) {
  return (
    <div className="card p-4">
      <p className="stat-label">{label}</p>
      <p className={`mt-1 text-xl font-bold ${cls}`}>{value}</p>
    </div>
  );
}
