import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/categories/[id]">
) {
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "分类不存在" }, { status: 404 });
  }

  const data: { name?: string; hasCityLayer?: boolean; sortOrder?: number } = {};
  if (typeof body?.name === "string" && body.name.trim()) {
    data.name = body.name.trim();
  }
  if (typeof body?.hasCityLayer === "boolean") {
    data.hasCityLayer = body.hasCityLayer;
  }
  if (typeof body?.sortOrder === "number") {
    data.sortOrder = body.sortOrder;
  }

  const category = await prisma.category.update({ where: { id }, data });
  return Response.json(category);
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/categories/[id]">
) {
  const { id } = await ctx.params;

  const [itemCount, subcategoryCount] = await Promise.all([
    prisma.item.count({ where: { categoryId: id } }),
    prisma.subcategory.count({ where: { categoryId: id } }),
  ]);

  if (itemCount > 0 || subcategoryCount > 0) {
    return Response.json(
      {
        error: `这个分类下还有 ${itemCount} 条收藏和 ${subcategoryCount} 个子分类,请先清空或移动它们`,
      },
      { status: 400 }
    );
  }

  await prisma.category.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
