import { getAllStocks } from "@/lib/queries";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const stocks = await getAllStocks();
  return (
    <div className="container-page py-12">
      <h1 className="sr-only">Admin</h1>
      <AdminDashboard stocks={stocks.map((s) => ({ id: s.id, symbol: s.symbol, name: s.name }))} />
    </div>
  );
}
