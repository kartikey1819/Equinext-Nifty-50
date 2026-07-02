import Link from "next/link";
import { getAllBaskets, getCategories } from "@/lib/queries";
import { BasketCard } from "@/components/BasketCard";

export const metadata = {
  title: "All Baskets",
  description: "Browse all curated stock baskets from Equinext Strategies.",
};

export default async function BasketsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [baskets, categories] = await Promise.all([
    getAllBaskets(),
    getCategories(),
  ]);

  const filtered = category
    ? baskets.filter((b) => b.category?.slug === category)
    : baskets;

  return (
    <div className="container-page py-12">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Stock baskets
        </h1>
        <p className="mt-3 text-gray-500">
          Each basket is a curated portfolio of stocks with a defined thesis, transparent
          weights and full fundamentals. Filter by category to find your fit.
        </p>
      </div>

      {/* Category filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        <FilterPill href="/baskets" active={!category} label="All" />
        {categories.map((c) => (
          <FilterPill
            key={c.id}
            href={`/baskets?category=${c.slug}`}
            active={category === c.slug}
            label={c.name}
          />
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-16 text-center text-gray-500">No baskets in this category yet.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((b) => (
            <BasketCard key={b.id} basket={b} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterPill({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        active
          ? "bg-brand-600 text-white"
          : "border border-gray-200 bg-white text-ink-soft hover:border-brand-200 hover:text-brand-700"
      }`}
    >
      {label}
    </Link>
  );
}
