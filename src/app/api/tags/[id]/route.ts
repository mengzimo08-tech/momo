import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/tags/[id]">
) {
  const { id } = await ctx.params;
  await prisma.tag.delete({ where: { id } }).catch(() => {});
  return new Response(null, { status: 204 });
}
