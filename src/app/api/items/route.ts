import { prisma } from "@/lib/prisma";
import { syncItemTags } from "@/lib/tags";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const categoryId = searchParams.get("categoryId") || undefined;
  const cityId = searchParams.get("cityId") || undefined;
  const subcategoryId = searchParams.get("subcategoryId") || undefined;
  const wantToBuy = searchParams.get("wantToBuy");
  const tried = searchParams.get("tried");

  const where: Prisma.ItemWhereInput = {};
  if (categoryId) where.categoryId = categoryId;
  if (cityId) where.cityId = cityId;
  if (subcategoryId) where.subcategoryId = subcategoryId;
  if (wantToBuy === "1") where.wantToBuy = true;
  if (tried === "1") where.isTried = true;
  if (tried === "0") where.isTried = false;

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { note: { contains: q, mode: "insensitive" } },
      { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
      { city: { name: { contains: q, mode: "insensitive" } } },
      { subcategory: { name: { contains: q, mode: "insensitive" } } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  const items = await prisma.item.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      city: true,
      subcategory: true,
      tags: { include: { tag: true } },
      _count: { select: { logs: true } },
    },
  });

  return Response.json(items);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const {
    url,
    title,
    note,
    coverImageUrl,
    coverSource,
    categoryId,
    cityId,
    subcategoryId,
    wantToBuy,
    tags,
  } = (body ?? {}) as {
    url?: string;
    title?: string;
    note?: string;
    coverImageUrl?: string;
    coverSource?: string;
    categoryId?: string;
    cityId?: string;
    subcategoryId?: string;
    wantToBuy?: boolean;
    tags?: string[];
  };

  if (!title?.trim()) {
    return Response.json({ error: "标题不能为空" }, { status: 400 });
  }
  if (!categoryId) {
    return Response.json({ error: "请选择分类" }, { status: 400 });
  }

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    return Response.json({ error: "分类不存在" }, { status: 404 });
  }
  if (category.hasCityLayer && !cityId) {
    return Response.json({ error: "这个分类需要先选城市" }, { status: 400 });
  }

  const item = await prisma.item.create({
    data: {
      url: url?.trim() || undefined,
      title: title.trim(),
      note: note?.trim() || undefined,
      coverImageUrl: coverImageUrl || undefined,
      coverSource: coverSource === "auto" ? "auto" : "manual",
      categoryId,
      cityId: category.hasCityLayer ? cityId : undefined,
      subcategoryId: subcategoryId || undefined,
      wantToBuy: Boolean(wantToBuy),
    },
  });

  if (tags && tags.length > 0) {
    await syncItemTags(item.id, tags);
  }

  const full = await prisma.item.findUnique({
    where: { id: item.id },
    include: { category: true, city: true, subcategory: true, tags: { include: { tag: true } } },
  });

  return Response.json(full, { status: 201 });
}
