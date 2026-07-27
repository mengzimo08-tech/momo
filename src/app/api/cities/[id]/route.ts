import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/cities/[id]">
) {
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";

  if (!name) {
    return Response.json({ error: "城市名称不能为空" }, { status: 400 });
  }

  const existing = await prisma.city.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "城市不存在" }, { status: 404 });
  }

  const city = await prisma.city.update({ where: { id }, data: { name } });
  return Response.json(city);
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/cities/[id]">
) {
  const { id } = await ctx.params;

  const [itemCount, subcategoryCount] = await Promise.all([
    prisma.item.count({ where: { cityId: id } }),
    prisma.subcategory.count({ where: { cityId: id } }),
  ]);

  if (itemCount > 0 || subcategoryCount > 0) {
    return Response.json(
      {
        error: `这个城市下还有 ${itemCount} 条收藏和 ${subcategoryCount} 个子分类,请先清空或移动它们`,
      },
      { status: 400 }
    );
  }

  await prisma.city.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
