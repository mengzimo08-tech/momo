import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ItemDetailActions from "@/components/ItemDetailActions";
import ItemLogSection from "@/components/ItemLogSection";

export default async function ItemDetailPage(props: PageProps<"/item/[id]">) {
  const { id } = await props.params;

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

  if (!item) notFound();

  const breadcrumb = [item.category.name, item.city?.name, item.subcategory?.name]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
      <Link href="/" className="text-sm text-zinc-500">
        ← 返回
      </Link>

      {item.coverImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.coverImageUrl}
          alt={item.title}
          className="mt-3 max-h-[420px] w-full rounded-xl object-cover"
        />
      )}

      <h1 className="mt-3 text-xl font-semibold text-zinc-900">{item.title}</h1>
      <p className="mt-1 text-sm text-zinc-500">{breadcrumb}</p>

      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 block truncate text-sm text-blue-600 underline"
        >
          {item.url}
        </a>
      )}

      {item.note && <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-700">{item.note}</p>}

      {item.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.map(({ tag }) => (
            <span key={tag.id} className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600">
              #{tag.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4">
        <ItemDetailActions itemId={item.id} wantToBuy={item.wantToBuy} isTried={item.isTried} />
      </div>

      <ItemLogSection itemId={item.id} initialLogs={item.logs} />
    </div>
  );
}
