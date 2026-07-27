import Link from "next/link";
import type { ItemWithRelations } from "@/types";

export default function ItemCard({ item }: { item: ItemWithRelations }) {
  const meta = [item.city?.name, item.subcategory?.name].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/item/${item.id}`}
      className="block overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm"
    >
      <div className="relative bg-zinc-100">
        {item.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.coverImageUrl}
            alt={item.title}
            loading="lazy"
            className="w-full object-cover"
          />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center text-3xl text-zinc-300">
            🔖
          </div>
        )}
        <div className="absolute left-2 top-2 flex gap-1">
          {item.wantToBuy && (
            <span className="rounded-full bg-white/90 px-2 py-0.5 text-xs shadow">🛒</span>
          )}
          {item.isTried && (
            <span className="rounded-full bg-white/90 px-2 py-0.5 text-xs shadow">✅</span>
          )}
        </div>
      </div>
      <div className="p-2.5">
        <p className="line-clamp-2 text-sm font-medium text-zinc-900">{item.title}</p>
        <p className="mt-1 truncate text-xs text-zinc-500">
          {item.category.name}
          {meta ? ` · ${meta}` : ""}
        </p>
        {item.tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map(({ tag }) => (
              <span
                key={tag.id}
                className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
