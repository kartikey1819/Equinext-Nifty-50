import Link from "next/link";

export const metadata = {
  title: "About",
  description: "How Equinext Strategies researches, curates and packages stock baskets.",
};

export default function AboutPage() {
  return (
    <div className="container-page py-16">
      <div className="max-w-3xl">
        <span className="badge bg-brand-50 text-brand-700 ring-brand-600/20">About us</span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-ink">
          Disciplined investing, made simple.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Equinext Strategies exists to bridge the gap between rigorous equity research and the
          everyday investor. We do the hard work of analysing businesses, constructing portfolios
          and managing weights — and package it into transparent, ready-to-invest baskets you can
          understand at a glance.
        </p>
      </div>

      <div className="mt-16 grid gap-8 md:grid-cols-3">
        {[
          {
            title: "Research-first",
            body: "Every basket starts with fundamentals — quality of business, return ratios, balance-sheet strength and valuation. No tips, no hype.",
          },
          {
            title: "Radically transparent",
            body: "You see every constituent, every weight and every metric. Our methodology is published alongside each basket — no black boxes.",
          },
          {
            title: "Built to compound",
            body: "We favour durable, category-leading businesses and disciplined rebalancing so your capital can compound across cycles.",
          },
        ].map((c) => (
          <div key={c.title} className="card p-7">
            <h3 className="text-lg font-bold text-ink">{c.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">{c.body}</p>
          </div>
        ))}
      </div>

      {/* Process */}
      <div className="mt-20 max-w-3xl">
        <h2 className="text-2xl font-bold tracking-tight text-ink">Our process</h2>
        <ol className="mt-8 space-y-8">
          {[
            { n: "1", t: "Define the universe", d: "We start with India's listed large- and mid-cap companies and apply quality and liquidity filters." },
            { n: "2", t: "Screen on fundamentals", d: "We rank businesses on profitability (ROE/ROCE), growth, balance-sheet health and valuation." },
            { n: "3", t: "Construct the basket", d: "We assemble a diversified set of conviction names and assign weights aligned to the strategy's objective." },
            { n: "4", t: "Monitor & rebalance", d: "We track each holding and rebalance periodically to keep the basket aligned with its thesis." },
          ].map((s) => (
            <li key={s.n} className="flex gap-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white">
                {s.n}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-ink">{s.t}</h3>
                <p className="mt-1 text-gray-500">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-16 rounded-2xl bg-gray-50 p-8 text-center ring-1 ring-gray-100">
        <h2 className="text-xl font-bold text-ink">Want to learn more?</h2>
        <p className="mx-auto mt-2 max-w-lg text-gray-500">
          Explore our baskets or get in touch with the team to find a strategy that fits your goals.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/baskets" className="btn-primary">Explore baskets</Link>
          <Link href="/contact" className="btn-ghost">Contact us</Link>
        </div>
      </div>
    </div>
  );
}
