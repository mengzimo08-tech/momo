import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ItemCard from "@/components/ItemCard";

export default async function CartPage(props: PageProps<"/cart">) {
  const searchParams = await props.searchParams;
  const categoryId = typeof searchParams.category === "string" ? searchParams.category : "";
  const subcategoryId = typeof searchParams.sub === "string" ? searchParams.sub : "";

  const [categories, items] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { items: { where: { wantToBuy: true } } } } },
    }),
    prisma.item.findMany({
      where: {
        wantToBuy: true,
        ...(categoryId ? { categoryId } : {}),
        ...(subcategoryId ? { subcategoryId } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: { category: true, city: true, subcategory: true, tags: { include: { tag: true } } },
    }),
  ]);

  const categoriesWithItems = categories.filter((c) => c._count.items > 0);

  const subcategories = categoryId
    ? await prisma.subcategory.findMany({
        where: { categoryId, items: { some: { wantToBuy: true } } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      })
    : [];

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
      <h1 className="text-lg font-semibold text-zinc-900">🛒 购物车</h1>
      <p className="mt-1 text-sm text-zinc-500">发工资的时候一起看要买什么</p>

      {categoriesWithItems.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/cart"
            className={`rounded-full border px-3 py-1.5 text-sm ${
              !categoryId ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-700"
            }`}
          >
            全部
          </Link>
          {categoriesWithItems.map((c) => (
            <Link
              key={c.id}
              href={`/cart?category=${c.id}`}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                categoryId === c.id
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-700"
              }`}
            >
              {c.name} ({c._count.items})
            </Link>
          ))}
        </div>
      )}

      {subcategories.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          <Link
            href={`/cart?category=${categoryId}`}
            className={`rounded-full border px-3 py-1 text-xs ${
              !subcategoryId ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-600"
            }`}
          >
            全部子分类
          </Link>
          {subcategories.map((s) => (
            <Link
              key={s.id}
              href={`/cart?category=${categoryId}&sub=${s.id}`}
              className={`rounded-full border px-3 py-1 text-xs ${
                subcategoryId === s.id
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-600"
              }`}
            >
              {s.name}
            </Link>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white py-16 text-center">
          <p className="text-zinc-500">购物车是空的</p>
          <p className="mt-1 text-xs text-zinc-400">在收藏详情页点&quot;加入购物车&quot;就会出现在这里</p>
        </div>
      ) : (
        <div className="masonry mt-4">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
