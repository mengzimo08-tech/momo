import { prisma } from "@/lib/prisma";
import { syncItemTags } from "@/lib/tags";
import { deleteImage, storagePathFromPublicUrl } from "@/lib/supabase";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/items/[id]">
) {
  const { id } = await ctx.params;
  const item = await prisma.item.findUnique({
    where: { id },
    include: {
      category: true,
      city: true,
      subcategory: true,
      tags: { include: { tag: true } },
      logs: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!item) {
    return Response.json({ error: "未找到该收藏" }, { status: 404 });
  }
  return Response.json(item);
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/items/[id]">
) {
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);

  const existing = await prisma.item.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "未找到该收藏" }, { status: 404 });
  }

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
    isTried,
    tags,
  } = body as {
    url?: string | null;
    title?: string;
    note?: string | null;
    coverImageUrl?: string | null;
    coverSource?: string;
    categoryId?: string;
    cityId?: string | null;
    subcategoryId?: string | null;
    wantToBuy?: boolean;
    isTried?: boolean;
    tags?: string[];
  };

  let nextCategory = null;
  if (categoryId) {
    nextCategory = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!nextCategory) {
      return Response.json({ error: "分类不存在" }, { status: 404 });
    }
    if (nextCategory.hasCityLayer && !("cityId" in body ? cityId : existing.cityId)) {
      return Response.json({ error: "这个分类需要先选城市" }, { status: 400 });
    }
  }

  const item = await prisma.item.update({
    where: { id },
    data: {
      ...("url" in body ? { url: url?.trim() || null } : {}),
      ...(title !== undefined ? { title: title.trim() } : {}),
      ...("note" in body ? { note: note?.trim() || null } : {}),
      ...("coverImageUrl" in body ? { coverImageUrl: coverImageUrl || null } : {}),
      ...(coverSource ? { coverSource } : {}),
      ...(categoryId
        ? {
            categoryId,
            cityId: nextCategory?.hasCityLayer ? cityId ?? existing.cityId : null,
            // 换了大分类之后原来的子分类多半对不上了,除非调用方明确传了新的子分类
            subcategoryId: "subcategoryId" in body ? subcategoryId || null : null,
          }
        : {}),
      ...(!categoryId && "cityId" in body ? { cityId: cityId || null } : {}),
      ...(!categoryId && "subcategoryId" in body ? { subcategoryId: subcategoryId || null } : {}),
      ...(wantToBuy !== undefined ? { wantToBuy } : {}),
      ...(isTried !== undefined ? { isTried } : {}),
    },
    include: { category: true, city: true, subcategory: true, tags: { include: { tag: true } } },
  });

  if (tags) {
    await syncItemTags(id, tags);
  }

  return Response.json(item);
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/items/[id]">
) {
  const { id } = await ctx.params;

  const existing = await prisma.item.findUnique({
    where: { id },
    include: { logs: true },
  });
  if (!existing) {
    return Response.json({ error: "未找到该收藏" }, { status: 404 });
  }

  await prisma.item.delete({ where: { id } });

  // 尽力清理存储里的图片,失败也不影响删除结果
  if (existing.coverSource === "manual" && existing.coverImageUrl) {
    const path = storagePathFromPublicUrl(existing.coverImageUrl);
    if (path) await deleteImage(path).catch(() => {});
  }
  for (const log of existing.logs) {
    for (const photo of log.photos) {
      const path = storagePathFromPublicUrl(photo);
      if (path) await deleteImage(path).catch(() => {});
    }
  }

  return new Response(null, { status: 204 });
}
