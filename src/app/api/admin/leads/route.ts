import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  // Attach basket names where present
  const basketIds = [...new Set(leads.map((l) => l.basketId).filter(Boolean) as string[])];
  const baskets = basketIds.length
    ? await prisma.basket.findMany({ where: { id: { in: basketIds } }, select: { id: true, name: true } })
    : [];
  const nameById = Object.fromEntries(baskets.map((b) => [b.id, b.name]));

  return NextResponse.json({
    leads: leads.map((l) => ({ ...l, basketName: l.basketId ? nameById[l.basketId] ?? null : null })),
  });
}
