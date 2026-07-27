"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import CategoryPicker from "@/components/CategoryPicker";
import CoverImagePicker from "@/components/CoverImagePicker";
import TagInput from "@/components/TagInput";
import type { ItemDetail, Taxonomy } from "@/types";

const EMPTY_TAXONOMY: Taxonomy = { categories: [], cities: [], subcategories: [], tags: [] };

export default function EditItemPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [taxonomy, setTaxonomy] = useState<Taxonomy>(EMPTY_TAXONOMY);

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [categoryValue, setCategoryValue] = useState<{
    categoryId?: string;
    cityId?: string;
    subcategoryId?: string;
  }>({});
  const [tags, setTags] = useState<string[]>([]);
  const [wantToBuy, setWantToBuy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch(`/api/items/${id}`).then((r) => r.json()),
      fetch("/api/taxonomy").then((r) => r.json()),
    ]).then(([item, tax]: [ItemDetail, Taxonomy]) => {
      setUrl(item.url || "");
      setTitle(item.title);
      setNote(item.note || "");
      setCoverImageUrl(item.coverImageUrl || "");
      setCategoryValue({
        categoryId: item.categoryId,
        cityId: item.cityId || undefined,
        subcategoryId: item.subcategoryId || undefined,
      });
      setTags(item.tags.map((t) => t.tag.name));
      setWantToBuy(item.wantToBuy);
      setTaxonomy(tax);
      setLoading(false);
    });
  }, [id]);

  async function handleSubmit() {
    if (!title.trim()) return setError("请填一个标题");
    if (!categoryValue.categoryId) return setError("请选一个分类");

    setSaving(true);
    setError("");
    const res = await fetch(`/api/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: url.trim() || null,
        title: title.trim(),
        note: note.trim() || null,
        coverImageUrl: coverImageUrl || null,
        categoryId: categoryValue.categoryId,
        cityId: categoryValue.cityId || null,
        subcategoryId: categoryValue.subcategoryId || null,
        wantToBuy,
        tags,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "保存失败");
      return;
    }
    router.push(`/item/${id}`);
  }

  if (loading) {
    return <div className="px-4 py-8 text-center text-zinc-400">加载中…</div>;
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
      <h1 className="text-lg font-semibold text-zinc-900">编辑收藏</h1>

      <div className="mt-4">
        <p className="mb-1.5 text-sm font-medium text-zinc-700">链接</p>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm focus:outline-none"
        />
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-sm font-medium text-zinc-700">标题</p>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm focus:outline-none"
        />
      </div>

      <div className="mt-4">
        <CoverImagePicker coverImageUrl={coverImageUrl} onChange={setCoverImageUrl} />
      </div>

      <div className="mt-4">
        <CategoryPicker
          taxonomy={taxonomy}
          value={categoryValue}
          onChange={setCategoryValue}
          onTaxonomyChange={(updater) => setTaxonomy(updater)}
        />
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-sm font-medium text-zinc-700">标签</p>
        <TagInput tags={tags} onChange={setTags} suggestions={taxonomy.tags.map((t) => t.name)} />
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-sm font-medium text-zinc-700">备注</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm focus:outline-none"
        />
      </div>

      <label className="mt-4 flex items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          checked={wantToBuy}
          onChange={(e) => setWantToBuy(e.target.checked)}
        />
        🛒 加入购物车(想买清单)
      </label>

      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="flex-1 rounded-xl bg-zinc-900 py-3 text-base font-medium text-white disabled:opacity-40"
        >
          {saving ? "保存中…" : "保存修改"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-zinc-300 px-4 py-3 text-base text-zinc-700"
        >
          取消
        </button>
      </div>
    </div>
  );
}
