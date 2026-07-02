import Link from "next/link";
import { getFeaturedBaskets, getPlatformStats } from "@/lib/queries";
import { BasketCard } from "@/components/BasketCard";

export default async function HomePage() {
  const [featured, stats] = await Promise.all([
    getFeaturedBaskets(),
    getPlatformStats(),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-gray-100">
        <div className="hero-grid absolute inset-0" />
        <div className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="container-page relative py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="badge bg-brand-50 text-brand-700 ring-brand-600/20">
              Research-backed model portfolios
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-6xl">
              Invest in baskets of
              <span className="text-brand-600"> quality stocks</span>, not guesswork.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-gray-600">
              Equinext Strategies packages India&apos;s best businesses into curated,
              ready-to-invest baskets — each with full fundamentals, a clear thesis and
              transparent weights. Pick a strategy that fits your goals and invest with conviction.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/baskets" className="btn-primary px-6 py-3 text-base">
                Explore Baskets
              </Link>
              <Link href="/about" className="btn-ghost px-6 py-3 text-base">
                How it works
              </Link>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6">
              <div>
                <dt className="stat-label">Curated baskets</dt>
                <dd className="text-3xl font-bold text-ink">{stats.baskets}</dd>
              </div>
              <div>
                <dt className="stat-label">Stocks covered</dt>
                <dd className="text-3xl font-bold text-ink">{stats.stocks}+</dd>
              </div>
              <div>
                <dt className="stat-label">Avg. rebalance</dt>
                <dd className="text-3xl font-bold text-ink">Qtr</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Featured baskets */}
      <section className="container-page py-20">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Featured baskets
            </h2>
            <p className="mt-2 text-gray-500">
              Hand-picked strategies across themes, risk levels and market caps.
            </p>
          </div>
          <Link href="/baskets" className="hidden text-sm font-semibold text-brand-600 hover:text-brand-700 sm:block">
            View all →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((b) => (
            <BasketCard key={b.id} basket={b} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-gray-100 bg-gray-50/60">
        <div className="container-page py-20">
          <h2 className="text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            How Equinext works
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "We research & curate",
                body: "Our team screens India's listed universe on fundamentals, quality and valuation to build conviction baskets.",
              },
              {
                step: "02",
                title: "You pick a strategy",
                body: "Browse baskets by theme and risk. Every constituent, weight and metric is fully transparent — no black boxes.",
              },
              {
                step: "03",
                title: "Invest & stay informed",
                body: "Each basket is rebalanced periodically. Track holdings, weights and performance, all in one place.",
              },
            ].map((c) => (
              <div key={c.step} className="card p-7">
                <span className="text-sm font-bold text-brand-500">{c.step}</span>
                <h3 className="mt-3 text-lg font-bold text-ink">{c.title}</h3>
                <p className="mt-2 text-sm text-gray-500">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-20">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-14 text-center shadow-card sm:px-16">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Ready to invest with conviction?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Explore our baskets or talk to the Equinext team about building a portfolio
            around your goals.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/baskets" className="btn bg-white px-6 py-3 text-base text-brand-700 hover:bg-brand-50">
              Browse baskets
            </Link>
            <Link href="/contact" className="btn border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10">
              Talk to us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
