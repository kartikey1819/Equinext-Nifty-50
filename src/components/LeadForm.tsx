"use client";

import { useState } from "react";

export function LeadForm({
  basketId,
  basketName,
  compact = false,
}: {
  basketId?: string;
  basketName?: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, basketId }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Something went wrong");
      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError((err as Error).message);
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl bg-emerald-50 p-5 text-center ring-1 ring-emerald-600/20">
        <p className="font-semibold text-emerald-700">Thank you! 🎉</p>
        <p className="mt-1 text-sm text-emerald-600">
          The Equinext team will reach out to you shortly
          {basketName ? ` about ${basketName}` : ""}.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className={compact ? "space-y-4" : "grid gap-4 sm:grid-cols-2"}>
        <Field name="name" label="Full name" required placeholder="Jane Doe" />
        <Field name="email" label="Email" type="email" required placeholder="jane@example.com" />
      </div>
      <div className={compact ? "space-y-4" : "grid gap-4 sm:grid-cols-2"}>
        <Field name="phone" label="Phone" placeholder="+91 98765 43210" />
        {basketName && (
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Interested in</label>
            <input
              readOnly
              value={basketName}
              className="w-full cursor-default rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600"
            />
          </div>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-ink">Message (optional)</label>
        <textarea
          name="message"
          rows={3}
          placeholder="Tell us about your investment goals…"
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
      </div>
      {status === "error" && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={status === "loading"} className="btn-primary w-full py-3 disabled:opacity-60">
        {status === "loading" ? "Submitting…" : basketName ? "Express interest" : "Send message"}
      </button>
      <p className="text-center text-xs text-gray-400">
        We&apos;ll never share your details. This is an interest enquiry, not a transaction.
      </p>
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  required = false,
  placeholder,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
      />
    </div>
  );
}
