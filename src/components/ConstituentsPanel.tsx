"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatPercent, formatINR, formatNumber, returnClass } from "@/lib/format";

/** Serializable shape passed from the (server) basket page. */
export type PanelConstituent = {
  id: string;
  symbol: string;
  name: string;
  weight: number;
  reason: string | null;
  currentPrice: number | null;
  peRatio: number | null;
  roe: number | null;
  return1y: number | null;
};

type Tab = "holdings" | "why";

export function ConstituentsPanel({
  constituents,
  totalWeight,
}: {
  constituents: PanelConstituent[];
  totalWeight: number;
}) {
  const [tab, setTab] = useState<Tab>("holdings");
  const maxWeight = Math.max(...constituents.map((c) => c.weight), 1);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">Constituents &amp; weights</h2>
        <span className="text-sm text-gray-400">Total: {formatPercent(totalWeight, 0)}</span>
      </div>

      {/* Tab switcher */}
      <div className="mt-4 inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1 text-sm">
        <TabButton active={tab === "holdings"} onClick={() => setTab("holdings")}>
          Holdings &amp; weights
        </TabButton>
        <TabButton active={tab === "why"} onClick={() => setTab("why")}>
          Why these stocks
        </TabButton>
      </div>

      {tab === "holdings" ? (
        <>
          <div className="mt-4 overflow-hidden rounded-2xl border border-gray-100">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100 text-sm">
                <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Stock</th>
                    <th className="px-4 py-3 font-medium">Weight</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Price</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">P/E</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">ROE</th>
                    <th className="px-4 py-3 font-medium">1Y</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {constituents.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-1.5">
                          <Link href={`/stocks/${c.symbol}`} className="group block">
                            <span className="font-semibold text-ink group-hover:text-brand-600">
                              {c.symbol}
                            </span>
                            <span className="block text-xs text-gray-400">{c.name}</span>
                          </Link>
                          {c.reason && <InfoPopover symbol={c.symbol} reason={c.reason} />}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full bg-brand-500"
                              style={{ width: `${Math.min(100, (c.weight / maxWeight) * 100)}%` }}
                            />
                          </div>
                          <span className="font-medium text-ink">{formatPercent(c.weight, 0)}</span>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-gray-600 sm:table-cell">{formatINR(c.currentPrice)}</td>
                      <td className="hidden px-4 py-3 text-gray-600 md:table-cell">{formatNumber(c.peRatio)}</td>
                      <td className="hidden px-4 py-3 text-gray-600 md:table-cell">{formatPercent(c.roe)}</td>
                      <td className={`px-4 py-3 font-medium ${returnClass(c.return1y)}`}>
                        {formatPercent(c.return1y)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Tap the <InfoGlyph className="inline h-3.5 w-3.5 -mt-0.5 text-gray-400" /> beside any stock to see why it's
            held, or open the <span className="font-medium text-gray-500">Why these stocks</span> tab. Click a stock to
            view its full fundamentals. Weights are indicative and reset at each rebalance.
          </p>
        </>
      ) : (
        <div className="mt-4 space-y-3">
          {constituents.map((c) => (
            <div key={c.id} className="rounded-xl border border-gray-100 bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <Link href={`/stocks/${c.symbol}`} className="group min-w-0">
                  <span className="font-semibold text-ink group-hover:text-brand-600">{c.symbol}</span>
                  <span className="ml-2 truncate text-xs text-gray-400">{c.name}</span>
                </Link>
                <span className="badge shrink-0 bg-brand-50 text-brand-700 ring-brand-600/20">
                  {formatPercent(c.weight, 0)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                {c.reason ?? "This stock forms part of the basket's diversified allocation."}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 font-medium transition ${
        active ? "bg-white text-ink shadow-sm ring-1 ring-gray-200" : "text-gray-500 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/** The small "i" glyph, reused in the button and the caption. */
function InfoGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 9a1 1 0 011-1h.5a1 1 0 011 1v4a1 1 0 11-2 0V10a1 1 0 01-.5-1zm1-4.25a1.25 1.25 0 100 2.5 1.25 1.25 0 000-2.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Accessible click-to-open info popover explaining why a stock is in the basket. */
function InfoPopover({ symbol, reason }: { symbol: string; reason: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Why ${symbol} is in this basket`}
        className="mt-0.5 rounded-full text-gray-300 transition hover:text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
      >
        <InfoGlyph className="h-4 w-4" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-1/2 top-6 z-20 w-64 -translate-x-1/2 rounded-xl border border-gray-100 bg-white p-3 text-xs leading-relaxed text-gray-600 shadow-card"
        >
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-brand-700">
            Why {symbol}?
          </span>
          {reason}
        </span>
      )}
    </span>
  );
}
