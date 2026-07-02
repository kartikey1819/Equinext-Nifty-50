"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatINR, formatCrores, formatNumber, formatPercent, returnClass } from "@/lib/format";

type Stock = {
  symbol: string;
  name: string;
  sector: string | null;
  currentPrice: number | null;
  marketCap: number | null;
  peRatio: number | null;
  roe: number | null;
  return1y: number | null;
};

type SortKey = "marketCap" | "peRatio" | "roe" | "return1y";

export function StockTable({ stocks }: { stocks: Stock[] }) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("marketCap");
  const [asc, setAsc] = useState(false);

  const sectors = useMemo(
    () => ["All", ...Array.from(new Set(stocks.map((s) => s.sector).filter(Boolean) as string[])).sort()],
    [stocks]
  );

  const rows = useMemo(() => {
    let r = stocks.filter((s) => {
      const matchesQuery =
        !query ||
        s.symbol.toLowerCase().includes(query.toLowerCase()) ||
        s.name.toLowerCase().includes(query.toLowerCase());
      const matchesSector = sector === "All" || s.sector === sector;
      return matchesQuery && matchesSector;
    });
    r = [...r].sort((a, b) => {
      const av = a[sortKey] ?? -Infinity;
      const bv = b[sortKey] ?? -Infinity;
      return asc ? av - bv : bv - av;
    });
    return r;
  }, [stocks, query, sector, sortKey, asc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setAsc(!asc);
    else {
      setSortKey(key);
      setAsc(false);
    }
  }

  const arrow = (key: SortKey) => (sortKey === key ? (asc ? " ↑" : " ↓") : "");

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or symbol…"
          className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 sm:max-w-xs"
        />
        <select
          value={sector}
          onChange={(e) => setSector(e.target.value)}
          className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          {sectors.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <p className="mt-3 text-sm text-gray-400">{rows.length} stocks</p>

      <div className="mt-3 overflow-hidden rounded-2xl border border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Sector</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <SortTh label={`Mkt Cap${arrow("marketCap")}`} onClick={() => toggleSort("marketCap")} hide />
                <SortTh label={`P/E${arrow("peRatio")}`} onClick={() => toggleSort("peRatio")} hide />
                <SortTh label={`ROE${arrow("roe")}`} onClick={() => toggleSort("roe")} hide />
                <SortTh label={`1Y${arrow("return1y")}`} onClick={() => toggleSort("return1y")} />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((s) => (
                <tr key={s.symbol} className="hover:bg-gray-50/60">
                  <td className="px-4 py-3">
                    <Link href={`/stocks/${s.symbol}`} className="group block">
                      <span className="font-semibold text-ink group-hover:text-brand-600">{s.symbol}</span>
                      <span className="block max-w-[160px] truncate text-xs text-gray-400">{s.name}</span>
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 text-gray-600 sm:table-cell">{s.sector ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{formatINR(s.currentPrice)}</td>
                  <td className="hidden px-4 py-3 text-gray-600 md:table-cell">{formatCrores(s.marketCap)}</td>
                  <td className="hidden px-4 py-3 text-gray-600 md:table-cell">{formatNumber(s.peRatio)}</td>
                  <td className="hidden px-4 py-3 text-gray-600 md:table-cell">{formatPercent(s.roe)}</td>
                  <td className={`px-4 py-3 font-medium ${returnClass(s.return1y)}`}>{formatPercent(s.return1y)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SortTh({ label, onClick, hide = false }: { label: string; onClick: () => void; hide?: boolean }) {
  return (
    <th className={`px-4 py-3 font-medium ${hide ? "hidden md:table-cell" : ""}`}>
      <button onClick={onClick} className="hover:text-brand-600">{label}</button>
    </th>
  );
}
