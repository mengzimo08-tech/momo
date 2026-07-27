"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ItemDetailActions({
  itemId,
  wantToBuy,
  isTried,
}: {
  itemId: string;
  wantToBuy: boolean;
  isTried: boolean;
}) {
  const router = useRouter();
  const [want, setWant] = useState(wantToBuy);
  const [tried, setTried] = useState(isTried);
  const [deleting, setDeleting] = useState(false);

  async function toggle(field: "wantToBuy" | "isTried", nextValue: boolean) {
    if (field === "wantToBuy") setWant(nextValue);
    else setTried(nextValue);

    await fetch(`/api/items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: nextValue }),
    });
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("确定要删除这条收藏吗?删除后无法恢复")) return;
    setDeleting(true);
    const res = await fetch(`/api/items/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      setDeleting(false);
      alert("删除失败");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => toggle("wantToBuy", !want)}
        className={`rounded-full border px-3 py-1.5 text-sm ${
          want ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-700"
        }`}
      >
        🛒 {want ? "已加入购物车" : "加入购物车"}
      </button>
      <button
        type="button"
        onClick={() => toggle("isTried", !tried)}
        className={`rounded-full border px-3 py-1.5 text-sm ${
          tried ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-700"
        }`}
      >
        ✅ {tried ? "已试过" : "标记为已试过"}
      </button>
      <a
        href={`/item/${itemId}/edit`}
        className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700"
      >
        编辑
      </a>
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        className="rounded-full border border-red-200 px-3 py-1.5 text-sm text-red-500 disabled:opacity-40"
      >
        {deleting ? "删除中…" : "删除"}
      </button>
    </div>
  );
}
