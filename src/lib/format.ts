/** Formatting helpers for the Indian market context. */

export function formatINR(value?: number | null, opts?: { compact?: boolean }): string {
  if (value == null) return "—";
  if (opts?.compact) {
    if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
    if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)} L`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

/** Market cap is stored in INR crores. */
export function formatCrores(croreValue?: number | null): string {
  if (croreValue == null) return "—";
  if (croreValue >= 1e5) return `₹${(croreValue / 1e5).toFixed(2)} L Cr`;
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(croreValue)} Cr`;
}

export function formatNumber(value?: number | null, digits = 2): string {
  if (value == null) return "—";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: digits }).format(value);
}

export function formatPercent(value?: number | null, digits = 1): string {
  if (value == null) return "—";
  return `${value.toFixed(digits)}%`;
}

export function returnClass(value?: number | null): string {
  if (value == null) return "text-gray-400";
  return value >= 0 ? "text-emerald-600" : "text-red-600";
}

export function riskClass(level: string): string {
  switch (level.toLowerCase()) {
    case "low":
      return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
    case "high":
      return "bg-red-50 text-red-700 ring-red-600/20";
    default:
      return "bg-amber-50 text-amber-700 ring-amber-600/20";
  }
}
