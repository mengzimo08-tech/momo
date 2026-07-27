import { prisma } from "@/lib/prisma";
import { deleteImage, storagePathFromPublicUrl } from "@/lib/supabase";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/items/[id]/logs/[logId]">
) {
  const { logId } = await ctx.params;
  const body = await request.json().catch(() => null);

  const existing = await prisma.itemLog.findUnique({ where: { id: logId } });
  if (!existing) {
    return Response.json({ error: "未找到这条记录" }, { status: 404 });
  }

  const content = typeof body?.content === "string" ? body.content.trim() : undefined;
  const photos = Array.isArray(body?.photos)
    ? body.photos.filter((p: unknown) => typeof p === "string")
    : undefined;

  const log = await prisma.itemLog.update({
    where: { id: logId },
    data: {
      ...(content !== undefined ? { content } : {}),
      ...(photos !== undefined ? { photos } : {}),
    },
  });

  return Response.json(log);
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/items/[id]/logs/[logId]">
) {
  const { logId } = await ctx.params;

  const existing = await prisma.itemLog.findUnique({ where: { id: logId } });
  if (!existing) {
    return Response.json({ error: "未找到这条记录" }, { status: 404 });
  }

  await prisma.itemLog.delete({ where: { id: logId } });

  for (const photo of existing.photos) {
    const path = storagePathFromPublicUrl(photo);
    if (path) await deleteImage(path).catch(() => {});
  }

  return new Response(null, { status: 204 });
}
