"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CategoryPicker from "@/components/CategoryPicker";
import CoverImagePicker from "@/components/CoverImagePicker";
import TagInput from "@/components/TagInput";
import type { Taxonomy } from "@/types";

const EMPTY_TAXONOMY: Taxonomy = { categories: [], cities: [], subcategories: [], tags: [] };

export default function AddPage() {
  const router = useRouter();
  const [taxonomy, setTaxonomy] = useState<Taxonomy>(EMPTY_TAXONOMY);

  const [url, setUrl] = useState("");
  const [scrapeStatus, setScrapeStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [scrapeMessage, setScrapeMessage] = useState("");

  const [title, setTitle] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverSource, setCoverSource] = useState<"auto" | "manual">("manual");
  const [note, setNote] = useState("");
  const [categoryValue, setCategoryValue] = useState<{
    categoryId?: string;
    cityId?: string;
    subcategoryId?: string;
  }>({});
  const [tags, setTags] = useState<string[]>([]);
  const [wantToBuy, setWantToBuy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    fetch("/api/taxonomy")
      .then((r) => r.json())
      .then(setTaxonomy);

    // 尝试自动读取剪贴板里的链接,省一步手动粘贴(可能因为没有权限静默失败,不影响流程)
    navigator.clipboard
      ?.readText()
      .then((text) => {
        if (/^https?:\/\//i.test(text.trim())) {
          setUrl(text.trim());
          runScrape(text.trim());
        }
      })
      .catch(() => {});
  }, []);

  async function runScrape(targetUrl: string) {
    if (!/^https?:\/\//i.test(targetUrl)) return;
    setScrapeStatus("loading");
    setScrapeMessage("");
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });
      const data = await res.json();
      if (data.error) {
        setScrapeStatus("error");
        setScrapeMessage(data.error);
        return;
      }
      if (data.title) setTitle(data.title);
      if (data.image) {
        setCoverImageUrl(data.image);
        setCoverSource("auto");
      }
      setScrapeStatus("done");
    } catch {
      setScrapeStatus("error");
      setScrapeMessage("抓取失败,请手动填写标题和封面");
    }
  }

  async function handleSubmit() {
    if (!title.trim()) {
      setSubmitError("请填一个标题");
      return;
    }
    if (!categoryValue.categoryId) {
      setSubmitError("请选一个分类");
      return;
    }
    setSaving(true);
    setSubmitError("");

    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: url.trim() || undefined,
        title: title.trim(),
        note: note.trim() || undefined,
        coverImageUrl: coverImageUrl || undefined,
        coverSource,
        categoryId: categoryValue.categoryId,
        cityId: categoryValue.cityId,
        subcategoryId: categoryValue.subcategoryId,
        wantToBuy,
        tags,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setSubmitError(data.error || "保存失败");
      return;
    }
    router.push(`/item/${data.id}`);
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
      <h1 className="text-lg font-semibold text-zinc-900">添加收藏</h1>

      <div className="mt-4">
        <p className="mb-1.5 text-sm font-medium text-zinc-700">链接</p>
        <div className="flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={() => url && scrapeStatus === "idle" && runScrape(url)}
            placeholder="粘贴小红书/Instagram/公众号/任意网页链接"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={() => runScrape(url)}
            disabled={!url || scrapeStatus === "loading"}
            className="shrink-0 rounded-lg border border-zinc-300 px-3 py-2.5 text-sm text-zinc-700 disabled:opacity-40"
          >
            {scrapeStatus === "loading" ? "抓取中…" : "抓取预览"}
          </button>
        </div>
        {scrapeStatus === "error" && (
          <p className="mt-1 text-sm text-amber-600">{scrapeMessage} · 没关系,手动填就好</p>
        )}
        {scrapeStatus === "done" && (
          <p className="mt-1 text-sm text-emerald-600">抓到预览了,可以再检查/修改一下</p>
        )}
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-sm font-medium text-zinc-700">标题</p>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="给这条收藏起个标题"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm focus:outline-none"
        />
      </div>

      <div className="mt-4">
        <CoverImagePicker
          coverImageUrl={coverImageUrl}
          onChange={(u) => {
            setCoverImageUrl(u);
            setCoverSource("manual");
          }}
        />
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
          placeholder="写点备注,比如为什么想收藏这个"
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

      {submitError && <p className="mt-3 text-sm text-red-500">{submitError}</p>}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={saving}
        className="mt-5 w-full rounded-xl bg-zinc-900 py-3 text-base font-medium text-white disabled:opacity-40"
      >
        {saving ? "保存中…" : "保存收藏"}
      </button>
    </div>
  );
}
