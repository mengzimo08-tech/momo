import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ItemCard from "@/components/ItemCard";

export default async function CategoryPage(props: PageProps<"/category/[id]">) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const cityId = typeof searchParams.city === "string" ? searchParams.city : "";
  const subcategoryId = typeof searchParams.sub === "string" ? searchParams.sub : "";

  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) notFound();

  // 需要按城市分的分类(攻略):先选城市
  if (category.hasCityLayer && !cityId) {
    const cities = await prisma.city.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { items: { where: { categoryId: id } } } } },
    });

    return (
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
        <BackLink />
        <h1 className="mt-2 text-lg font-semibold text-zinc-900">{category.name}</h1>
        <p className="mt-1 text-sm text-zinc-500">先选一个城市</p>

        {cities.length === 0 ? (
          <EmptyCityHint />
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {cities.map((city) => (
              <Link
                key={city.id}
                href={`/category/${id}?city=${city.id}`}
                className="flex flex-col items-center justify-center gap-1 rounded-xl border border-zinc-200 bg-white py-6 shadow-sm"
              >
                <span className="text-xl font-medium text-zinc-800">{city.name}</span>
                <span className="text-xs text-zinc-400">{city._count.items} 条</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  const city = cityId ? await prisma.city.findUnique({ where: { id: cityId } }) : null;
  if (category.hasCityLayer && cityId && !city) notFound();

  const subcategories = await prisma.subcategory.findMany({
    where: { categoryId: id, cityId: category.hasCityLayer ? cityId : null },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const items = await prisma.item.findMany({
    where: {
      categoryId: id,
      ...(category.hasCityLayer ? { cityId } : {}),
      ...(subcategoryId ? { subcategoryId } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { category: true, city: true, subcategory: true, tags: { include: { tag: true } } },
  });

  const baseHref = category.hasCityLayer ? `/category/${id}?city=${cityId}` : `/category/${id}`;

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
      {category.hasCityLayer ? (
        <Link href={`/category/${id}`} className="text-sm text-zinc-500">
          ← 换个城市
        </Link>
      ) : (
        <BackLink />
      )}
      <h1 className="mt-2 text-lg font-semibold text-zinc-900">
        {category.name}
        {city ? ` · ${city.name}` : ""}
      </h1>

      {subcategories.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href={baseHref}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              !subcategoryId
                ? "border-zinc-900 bg-zinc-900 text-white"
                : "border-zinc-300 bg-white text-zinc-700"
            }`}
          >
            全部
          </Link>
          {subcategories.map((s) => (
            <Link
              key={s.id}
              href={`${baseHref}&sub=${s.id}`}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                subcategoryId === s.id
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-700"
              }`}
            >
              {s.name}
            </Link>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white py-16 text-center">
          <p className="text-zinc-500">这里还没有收藏</p>
          <Link href="/add" className="mt-3 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white">
            去添加
          </Link>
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

function BackLink() {
  return (
    <Link href="/" className="text-sm text-zinc-500">
      ← 返回首页
    </Link>
  );
}

function EmptyCityHint() {
  return (
    <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white py-16 text-center">
      <p className="text-zinc-500">还没有城市,去添加一条收藏时顺手建一个吧</p>
      <Link href="/add" className="mt-3 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white">
        去添加
      </Link>
    </div>
  );
}
