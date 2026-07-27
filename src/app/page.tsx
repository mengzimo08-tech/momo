import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ItemCard from "@/components/ItemCard";
import SearchBox from "@/components/SearchBox";
import type { Prisma } from "@/generated/prisma/client";

const CATEGORY_ICONS: Record<string, string> = {
  攻略: "🗺️",
  家居: "🛋️",
  美妆: "💄",
  衣服配饰: "👗",
  拍照模版: "📸",
};

export default async function Home(props: PageProps<"/">) {
  const searchParams = await props.searchParams;
  const q = typeof searchParams.q === "string" ? searchParams.q.trim() : "";

  if (q) {
    const where: Prisma.ItemWhereInput = {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { note: { contains: q, mode: "insensitive" } },
        { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
        { city: { name: { contains: q, mode: "insensitive" } } },
        { subcategory: { name: { contains: q, mode: "insensitive" } } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ],
    };
    const items = await prisma.item.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { category: true, city: true, subcategory: true, tags: { include: { tag: true } } },
    });

    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
        <SearchBox defaultValue={q} />
        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm text-zinc-500">找到 {items.length} 条结果</p>
          <Link href="/" className="text-sm text-zinc-500 underline">
            清除搜索
          </Link>
        </div>
        {items.length === 0 ? (
          <p className="mt-10 text-center text-zinc-400">没有符合条件的收藏</p>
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

  const [categories, recentItems] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { items: true } } },
    }),
    prisma.item.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { category: true, city: true, subcategory: true, tags: { include: { tag: true } } },
    }),
  ]);

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
      <SearchBox defaultValue="" />

      <Link
        href="/add"
        className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-zinc-900 py-4 text-base font-medium text-white shadow-sm"
      >
        <span className="text-xl leading-none">＋</span> 添加收藏
      </Link>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/category/${c.id}`}
            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-zinc-200 bg-white py-4 shadow-sm"
          >
            <span className="text-2xl">{CATEGORY_ICONS[c.name] ?? "📁"}</span>
            <span className="text-sm font-medium text-zinc-800">{c.name}</span>
            <span className="text-xs text-zinc-400">{c._count.items} 条</span>
          </Link>
        ))}
        <Link
          href="/cart"
          className="flex flex-col items-center justify-center gap-1 rounded-xl border border-zinc-200 bg-white py-4 shadow-sm"
        >
          <span className="text-2xl">🛒</span>
          <span className="text-sm font-medium text-zinc-800">购物车</span>
          <span className="text-xs text-zinc-400">想买清单</span>
        </Link>
      </div>

      <h2 className="mt-6 mb-3 text-sm font-medium text-zinc-500">最近添加</h2>
      {recentItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white py-16 text-center">
          <p className="text-zinc-500">还没有收藏内容</p>
        </div>
      ) : (
        <div className="masonry">
          {recentItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
