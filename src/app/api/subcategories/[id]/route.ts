import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/subcategories/[id]">
) {
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";

  if (!name) {
    return Response.json({ error: "子分类名称不能为空" }, { status: 400 });
  }

  const existing = await prisma.subcategory.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "子分类不存在" }, { status: 404 });
  }

  const subcategory = await prisma.subcategory.update({ where: { id }, data: { name } });
  return Response.json(subcategory);
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/subcategories/[id]">
) {
  const { id } = await ctx.params;

  const itemCount = await prisma.item.count({ where: { subcategoryId: id } });
  if (itemCount > 0) {
    return Response.json(
      { error: `这个子分类下还有 ${itemCount} 条收藏,请先移动它们` },
      { status: 400 }
    );
  }

  await prisma.subcategory.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
