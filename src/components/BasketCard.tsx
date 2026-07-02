import Link from "next/link";
import { formatPercent, formatINR, returnClass, riskClass } from "@/lib/format";

type BasketCardProps = {
  basket: {
    slug: string;
    name: string;
    tagline: string | null;
    description: string;
    riskLevel: string;
    minInvestment: number;
    cagr: number | null;
    return1y: number | null;
    category: { name: string } | null;
    _count?: { constituents: number };
  };
};

export function BasketCard({ basket }: BasketCardProps) {
  return (
    <Link
      href={`/baskets/${basket.slug}`}
      className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          {basket.category && (
            <span className="badge bg-brand-50 text-brand-700 ring-brand-600/20">
              {basket.category.name}
            </span>
          )}
          <h3 className="mt-3 text-lg font-bold text-ink group-hover:text-brand-700">
            {basket.name}
          </h3>
        </div>
        <span className={`badge ${riskClass(basket.riskLevel)} shrink-0`}>{basket.riskLevel} risk</span>
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-gray-500">
        {basket.tagline ?? basket.description}
      </p>

      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-gray-100 pt-4">
        <div>
          <p className="stat-label">CAGR</p>
          <p className={`stat-value ${returnClass(basket.cagr)}`}>{formatPercent(basket.cagr)}</p>
        </div>
        <div>
          <p className="stat-label">1Y</p>
          <p className={`stat-value ${returnClass(basket.return1y)}`}>{formatPercent(basket.return1y)}</p>
        </div>
        <div>
          <p className="stat-label">Stocks</p>
          <p className="stat-value">{basket._count?.constituents ?? "—"}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-gray-500">
          Min. <span className="font-semibold text-ink">{formatINR(basket.minInvestment, { compact: true })}</span>
        </span>
        <span className="font-semibold text-brand-600 group-hover:translate-x-0.5 transition">
          View basket →
        </span>
      </div>
    </Link>
  );
}
