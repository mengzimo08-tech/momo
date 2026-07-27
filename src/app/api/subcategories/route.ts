import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId") || undefined;
  const cityId = searchParams.get("cityId");

  const subcategories = await prisma.subcategory.findMany({
    where: {
      categoryId,
      // cityId=none 显式表示只要非城市子分类;不传则不过滤
      ...(cityId === "none" ? { cityId: null } : cityId ? { cityId } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return Response.json(subcategories);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const categoryId = typeof body?.categoryId === "string" ? body.categoryId : "";
  const cityId = typeof body?.cityId === "string" ? body.cityId : null;

  if (!name || !categoryId) {
    return Response.json({ error: "子分类名称和所属大分类都不能为空" }, { status: 400 });
  }

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    return Response.json({ error: "大分类不存在" }, { status: 404 });
  }
  if (category.hasCityLayer && !cityId) {
    return Response.json({ error: "这个分类需要先选城市" }, { status: 400 });
  }

  const existing = await prisma.subcategory.findFirst({
    where: { categoryId, cityId, name },
  });
  if (existing) {
    return Response.json(existing, { status: 200 });
  }

  const count = await prisma.subcategory.count({ where: { categoryId, cityId } });
  const subcategory = await prisma.subcategory.create({
    data: { name, categoryId, cityId, sortOrder: count },
  });
  return Response.json(subcategory, { status: 201 });
}
