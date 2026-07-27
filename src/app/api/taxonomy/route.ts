import { prisma } from "@/lib/prisma";

// 一次性返回分类/城市/子分类/标签,给"添加"页和"管理"页做选择器用
export async function GET() {
  const [categories, cities, subcategories, tags] = await Promise.all([
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.city.findMany({ orderBy: { name: "asc" } }),
    prisma.subcategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  return Response.json({ categories, cities, subcategories, tags });
}
