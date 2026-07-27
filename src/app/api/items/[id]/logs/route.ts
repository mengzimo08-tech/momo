import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/items/[id]/logs">
) {
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  const content = typeof body?.content === "string" ? body.content.trim() : "";
  const photos = Array.isArray(body?.photos) ? body.photos.filter((p: unknown) => typeof p === "string") : [];

  if (!content && photos.length === 0) {
    return Response.json({ error: "写点感想或者传张照片吧" }, { status: 400 });
  }

  const item = await prisma.item.findUnique({ where: { id } });
  if (!item) {
    return Response.json({ error: "未找到该收藏" }, { status: 404 });
  }

  const log = await prisma.itemLog.create({
    data: { itemId: id, content, photos },
  });

  // 有了体验记录就顺手标记为"已试过"
  if (!item.isTried) {
    await prisma.item.update({ where: { id }, data: { isTried: true } });
  }

  return Response.json(log, { status: 201 });
}
