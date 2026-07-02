"use client";

import { useState } from "react";
import Link from "next/link";

type StockOption = { id: string; symbol: string; name: string };
type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  basketName: string | null;
  createdAt: string;
};

export function AdminDashboard({ stocks }: { stocks: StockOption[] }) {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState<"create" | "leads">("create");
  const [leads, setLeads] = useState<Lead[]>([]);

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/leads", { headers: { "x-admin-password": password } });
    if (res.ok) {
      const data = await res.json();
      setLeads(data.leads);
      setUnlocked(true);
    } else {
      setAuthError("Incorrect password.");
    }
  }

  async function refreshLeads() {
    const res = await fetch("/api/admin/leads", { headers: { "x-admin-password": password } });
    if (res.ok) setLeads((await res.json()).leads);
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-sm">
        <form onSubmit={unlock} className="card p-7">
          <h1 className="text-xl font-bold text-ink">Admin access</h1>
          <p className="mt-1 text-sm text-gray-500">Enter the admin password to continue.</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="mt-5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          {authError && <p className="mt-2 text-sm text-red-600">{authError}</p>}
          <button type="submit" className="btn-primary mt-4 w-full py-2.5">Unlock</button>
          <p className="mt-3 text-center text-xs text-gray-400">Default: equinext-admin (set ADMIN_PASSWORD in .env)</p>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2 border-b border-gray-100">
        <TabButton active={tab === "create"} onClick={() => setTab("create")} label="Create basket" />
        <TabButton
          active={tab === "leads"}
          onClick={() => {
            setTab("leads");
            refreshLeads();
          }}
          label={`Leads (${leads.length})`}
        />
      </div>

      <div className="mt-8">
        {tab === "create" ? (
          <CreateBasketForm stocks={stocks} password={password} />
        ) : (
          <LeadsTable leads={leads} onRefresh={refreshLeads} />
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
        active ? "border-brand-600 text-brand-700" : "border-transparent text-gray-500 hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
}

function CreateBasketForm({ stocks, password }: { stocks: StockOption[]; password: string }) {
  const [rows, setRows] = useState<{ stockId: string; weight: string }[]>([{ stockId: "", weight: "" }]);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [message, setMessage] = useState("");
  const [createdSlug, setCreatedSlug] = useState("");

  const totalWeight = rows.reduce((s, r) => s + (Number(r.weight) || 0), 0);

  function updateRow(i: number, key: "stockId" | "weight", value: string) {
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));
  }
  function addRow() {
    setRows((rs) => [...rs, { stockId: "", weight: "" }]);
  }
  function removeRow(i: number) {
    setRows((rs) => rs.filter((_, idx) => idx !== i));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const constituents = rows
      .filter((r) => r.stockId && Number(r.weight) > 0)
      .map((r) => ({ stockId: r.stockId, weight: Number(r.weight) }));

    const res = await fetch("/api/admin/baskets", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify({
        ...data,
        featured: data.featured === "on",
        constituents,
      }),
    });
    const body = await res.json();
    if (res.ok) {
      setStatus("success");
      setCreatedSlug(body.slug);
      form.reset();
      setRows([{ stockId: "", weight: "" }]);
    } else {
      setStatus("error");
      setMessage(body.error ?? "Failed to create basket.");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <Input name="name" label="Basket name" required placeholder="e.g. Green Energy Pioneers" />
        <Input name="tagline" label="Tagline" placeholder="One-line pitch" />
        <Textarea name="description" label="Short description" required rows={2} />
        <Textarea name="longDescription" label="Investment thesis (long)" rows={4} />
        <Textarea name="rationale" label="Methodology & rationale" rows={3} />
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Select name="riskLevel" label="Risk level" options={["Low", "Moderate", "High"]} />
          <Select name="rebalance" label="Rebalance" options={["Monthly", "Quarterly", "Half-yearly", "Yearly"]} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input name="category" label="Category" placeholder="e.g. Thematic" />
          <Input name="minInvestment" label="Min investment (₹)" type="number" placeholder="25000" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input name="cagr" label="CAGR %" type="number" placeholder="14.5" />
          <Input name="return1y" label="1Y return %" type="number" placeholder="9.2" />
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" name="featured" className="rounded border-gray-300" /> Feature on homepage
        </label>

        {/* Constituents */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-ink">Constituents &amp; weights</label>
            <span className={`text-xs font-medium ${Math.round(totalWeight) === 100 ? "text-emerald-600" : "text-amber-600"}`}>
              Total: {totalWeight}%
            </span>
          </div>
          <div className="mt-2 space-y-2">
            {rows.map((row, i) => (
              <div key={i} className="flex gap-2">
                <select
                  value={row.stockId}
                  onChange={(e) => updateRow(i, "stockId", e.target.value)}
                  className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                >
                  <option value="">Select stock…</option>
                  {stocks.map((s) => (
                    <option key={s.id} value={s.id}>{s.symbol} — {s.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={row.weight}
                  onChange={(e) => updateRow(i, "weight", e.target.value)}
                  placeholder="%"
                  className="w-20 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
                <button type="button" onClick={() => removeRow(i)} className="px-2 text-gray-400 hover:text-red-500">✕</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={addRow} className="mt-2 text-sm font-semibold text-brand-600 hover:text-brand-700">
            + Add stock
          </button>
        </div>
      </div>

      <div className="lg:col-span-2">
        {status === "error" && <p className="mb-3 text-sm text-red-600">{message}</p>}
        {status === "success" && (
          <p className="mb-3 text-sm text-emerald-600">
            Basket created!{" "}
            <Link href={`/baskets/${createdSlug}`} className="font-semibold underline">View it →</Link>
          </p>
        )}
        <button type="submit" disabled={status === "loading"} className="btn-primary px-8 py-3 disabled:opacity-60">
          {status === "loading" ? "Creating…" : "Create basket"}
        </button>
      </div>
    </form>
  );
}

function LeadsTable({ leads, onRefresh }: { leads: Lead[]; onRefresh: () => void }) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink">Captured leads</h2>
        <button onClick={onRefresh} className="text-sm font-semibold text-brand-600 hover:text-brand-700">↻ Refresh</button>
      </div>
      {leads.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-gray-400">No leads yet.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Interest</th>
                  <th className="px-4 py-3 font-medium">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50/60">
                    <td className="px-4 py-3 font-medium text-ink">{l.name}</td>
                    <td className="px-4 py-3 text-gray-600">{l.email}</td>
                    <td className="px-4 py-3 text-gray-600">{l.phone ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-600">{l.basketName ?? "General"}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(l.createdAt).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- small field helpers ---- */
function Input({ name, label, type = "text", required = false, placeholder }: { name: string; label: string; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink">{label}{required && <span className="text-red-500"> *</span>}</label>
      <input name={name} type={type} required={required} placeholder={placeholder} step="any"
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100" />
    </div>
  );
}
function Textarea({ name, label, rows = 3, required = false }: { name: string; label: string; rows?: number; required?: boolean }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink">{label}{required && <span className="text-red-500"> *</span>}</label>
      <textarea name={name} rows={rows} required={required}
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100" />
    </div>
  );
}
function Select({ name, label, options }: { name: string; label: string; options: string[] }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink">{label}</label>
      <select name={name} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}
