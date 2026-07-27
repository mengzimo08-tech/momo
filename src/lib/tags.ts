import { prisma } from "@/lib/prisma";

// 重新设置某个收藏条目关联的标签:清空旧关联,按名称 upsert 标签后重新关联
export async function syncItemTags(itemId: string, tagNames: string[]) {
  const names = Array.from(
    new Set(tagNames.map((t) => t.trim()).filter(Boolean))
  );

  await prisma.itemTag.deleteMany({ where: { itemId } });

  for (const name of names) {
    const tag = await prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    await prisma.itemTag.create({ data: { itemId, tagId: tag.id } });
  }
}
