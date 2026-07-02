import { prisma } from "./prisma";

export async function getFeaturedBaskets() {
  return prisma.basket.findMany({
    where: { published: true, featured: true },
    include: { category: true, _count: { select: { constituents: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function getAllBaskets() {
  return prisma.basket.findMany({
    where: { published: true },
    include: { category: true, _count: { select: { constituents: true } } },
    orderBy: [{ featured: "desc" }, { name: "asc" }],
  });
}

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function getBasketBySlug(slug: string) {
  return prisma.basket.findUnique({
    where: { slug },
    include: {
      category: true,
      constituents: {
        include: { stock: true },
        orderBy: { weight: "desc" },
      },
    },
  });
}

export async function getAllStocks() {
  return prisma.stock.findMany({ orderBy: { marketCap: "desc" } });
}

export async function getStockBySymbol(symbol: string) {
  return prisma.stock.findUnique({
    where: { symbol: symbol.toUpperCase() },
    include: {
      constituents: { include: { basket: true } },
    },
  });
}

export async function getPlatformStats() {
  const [baskets, stocks] = await Promise.all([
    prisma.basket.count({ where: { published: true } }),
    prisma.stock.count(),
  ]);
  return { baskets, stocks };
}
