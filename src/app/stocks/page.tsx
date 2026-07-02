import { getAllStocks } from "@/lib/queries";
import { StockTable } from "@/components/StockTable";

export const metadata = {
  title: "Stock Universe",
  description: "Explore the full universe of stocks covered by Equinext Strategies.",
};

export default async function StocksPage() {
  const stocks = await getAllStocks();

  return (
    <div className="container-page py-12">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Stock universe
        </h1>
        <p className="mt-3 text-gray-500">
          Every stock that powers our baskets, with key fundamentals. Search, filter by
          sector, and sort by the metrics that matter to you.
        </p>
      </div>

      <div className="mt-8">
        <StockTable
          stocks={stocks.map((s) => ({
            symbol: s.symbol,
            name: s.name,
            sector: s.sector,
            currentPrice: s.currentPrice,
            marketCap: s.marketCap,
            peRatio: s.peRatio,
            roe: s.roe,
            return1y: s.return1y,
          }))}
        />
      </div>
    </div>
  );
}
