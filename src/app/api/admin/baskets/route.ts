import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function POST(req: Request) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim();
    const constituents: { stockId: string; weight: number }[] = Array.isArray(body.constituents)
      ? body.constituents
      : [];

    if (!name || !description) {
      return NextResponse.json({ error: "Name and description are required." }, { status: 400 });
    }
    if (constituents.length === 0) {
      return NextResponse.json({ error: "Add at least one constituent stock." }, { status: 400 });
    }

    const slug = slugify(name);
    const existing = await prisma.basket.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: "A basket with this name already exists." }, { status: 409 });
    }

    let categoryId: string | null = null;
    if (body.category) {
      const catName = String(body.category).trim();
      const cat = await prisma.category.upsert({
        where: { name: catName },
        update: {},
        create: { name: catName, slug: slugify(catName) },
      });
      categoryId = cat.id;
    }

    const basket = await prisma.basket.create({
      data: {
        name,
        slug,
        tagline: body.tagline ? String(body.tagline).trim() : null,
        description,
        longDescription: body.longDescription ? String(body.longDescription).trim() : null,
        rationale: body.rationale ? String(body.rationale).trim() : null,
        riskLevel: body.riskLevel ? String(body.riskLevel) : "Moderate",
        minInvestment: Number(body.minInvestment) || 0,
        rebalance: body.rebalance ? String(body.rebalance) : "Quarterly",
        cagr: body.cagr != null ? Number(body.cagr) : null,
        return1y: body.return1y != null ? Number(body.return1y) : null,
        categoryId,
        featured: !!body.featured,
        constituents: {
          create: constituents
            .filter((c) => c.stockId && c.weight > 0)
            .map((c) => ({ stockId: c.stockId, weight: Number(c.weight) })),
        },
      },
      include: { constituents: true },
    });

    return NextResponse.json({ ok: true, slug: basket.slug }, { status: 201 });
  } catch (err) {
    console.error("create basket error", err);
    return NextResponse.json({ error: "Could not create basket." }, { status: 500 });
  }
}
