"use client";

import { useEffect, useState } from "react";
import type { Taxonomy } from "@/types";

function EditableRow({
  name,
  onRename,
  onDelete,
  extra,
}: {
  name: string;
  onRename: (name: string) => Promise<void>;
  onDelete: () => Promise<void>;
  extra?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex items-center justify-between gap-2 border-b border-zinc-100 py-2 last:border-0">
      {editing ? (
        <>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 px-2 py-1 text-sm focus:outline-none"
          />
          <button
            type="button"
            disabled={busy || !value.trim()}
            onClick={async () => {
              setBusy(true);
              await onRename(value.trim());
              setBusy(false);
              setEditing(false);
            }}
            className="shrink-0 rounded-full bg-zinc-900 px-3 py-1 text-xs text-white disabled:opacity-40"
          >
            保存
          </button>
          <button
            type="button"
            onClick={() => {
              setValue(name);
              setEditing(false);
            }}
            className="shrink-0 text-xs text-zinc-400"
          >
            取消
          </button>
        </>
      ) : (
        <>
          <span className="min-w-0 flex-1 truncate text-sm text-zinc-800">
            {name} {extra && <span className="text-xs text-zinc-400">{extra}</span>}
          </span>
          <button type="button" onClick={() => setEditing(true)} className="shrink-0 text-xs text-zinc-500">
            改名
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              if (!confirm(`确定删除"${name}"吗?`)) return;
              setBusy(true);
              await onDelete();
              setBusy(false);
            }}
            className="shrink-0 text-xs text-red-400"
          >
            删除
          </button>
        </>
      )}
    </div>
  );
}

function CreateForm({ placeholder, onCreate }: { placeholder: string; onCreate: (name: string) => Promise<void> }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="mt-2 flex gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm focus:outline-none"
      />
      <button
        type="button"
        disabled={busy || !value.trim()}
        onClick={async () => {
          setBusy(true);
          await onCreate(value.trim());
          setBusy(false);
          setValue("");
        }}
        className="shrink-0 rounded-full bg-zinc-900 px-3 py-1.5 text-xs text-white disabled:opacity-40"
      >
        + 新建
      </button>
    </div>
  );
}

async function handleDeleteResponse(res: Response) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    alert(data.error || "删除失败");
    return false;
  }
  return true;
}

export default function ManagePage() {
  const [taxonomy, setTaxonomy] = useState<Taxonomy | null>(null);
  const [subScopeCategory, setSubScopeCategory] = useState("");
  const [subScopeCity, setSubScopeCity] = useState("");

  function refresh() {
    fetch("/api/taxonomy")
      .then((r) => r.json())
      .then(setTaxonomy);
  }

  useEffect(refresh, []);

  if (!taxonomy) {
    return <div className="px-4 py-8 text-center text-zinc-400">加载中…</div>;
  }

  const scopeCategory = taxonomy.categories.find((c) => c.id === subScopeCategory);
  const visibleSubcategories = taxonomy.subcategories.filter((s) => {
    if (!subScopeCategory) return false;
    if (s.categoryId !== subScopeCategory) return false;
    if (scopeCategory?.hasCityLayer) return s.cityId === subScopeCity;
    return true;
  });

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-4">
      <h1 className="text-lg font-semibold text-zinc-900">分类管理</h1>
      <p className="mt-1 text-sm text-zinc-500">分类/子分类/城市/标签都可以在这里增删改</p>

      <section className="mt-5 rounded-xl border border-zinc-200 bg-white p-3">
        <h2 className="text-sm font-medium text-zinc-700">大分类</h2>
        <div className="mt-2">
          {taxonomy.categories.map((c) => (
            <EditableRow
              key={c.id}
              name={c.name}
              extra={c.hasCityLayer ? "按城市分" : undefined}
              onRename={async (name) => {
                await fetch(`/api/categories/${c.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ name }),
                });
                refresh();
              }}
              onDelete={async () => {
                const res = await fetch(`/api/categories/${c.id}`, { method: "DELETE" });
                if (await handleDeleteResponse(res)) refresh();
              }}
            />
          ))}
        </div>
        <CreateForm
          placeholder="新分类名称"
          onCreate={async (name) => {
            await fetch("/api/categories", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name }),
            });
            refresh();
          }}
        />
      </section>

      <section className="mt-4 rounded-xl border border-zinc-200 bg-white p-3">
        <h2 className="text-sm font-medium text-zinc-700">城市(用于&quot;攻略&quot;分类)</h2>
        <div className="mt-2">
          {taxonomy.cities.map((city) => (
            <EditableRow
              key={city.id}
              name={city.name}
              onRename={async (name) => {
                await fetch(`/api/cities/${city.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ name }),
                });
                refresh();
              }}
              onDelete={async () => {
                const res = await fetch(`/api/cities/${city.id}`, { method: "DELETE" });
                if (await handleDeleteResponse(res)) refresh();
              }}
            />
          ))}
        </div>
        <CreateForm
          placeholder="新城市名称"
          onCreate={async (name) => {
            await fetch("/api/cities", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name }),
            });
            refresh();
          }}
        />
      </section>

      <section className="mt-4 rounded-xl border border-zinc-200 bg-white p-3">
        <h2 className="text-sm font-medium text-zinc-700">子分类</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {taxonomy.categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSubScopeCategory(c.id);
                setSubScopeCity("");
              }}
              className={`rounded-full border px-3 py-1 text-xs ${
                subScopeCategory === c.id
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-600"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {scopeCategory?.hasCityLayer && (
          <div className="mt-2 flex flex-wrap gap-2">
            {taxonomy.cities.map((city) => (
              <button
                key={city.id}
                type="button"
                onClick={() => setSubScopeCity(city.id)}
                className={`rounded-full border px-3 py-1 text-xs ${
                  subScopeCity === city.id
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-300 bg-white text-zinc-600"
                }`}
              >
                {city.name}
              </button>
            ))}
          </div>
        )}

        {subScopeCategory && (!scopeCategory?.hasCityLayer || subScopeCity) && (
          <div className="mt-3">
            {visibleSubcategories.map((s) => (
              <EditableRow
                key={s.id}
                name={s.name}
                onRename={async (name) => {
                  await fetch(`/api/subcategories/${s.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name }),
                  });
                  refresh();
                }}
                onDelete={async () => {
                  const res = await fetch(`/api/subcategories/${s.id}`, { method: "DELETE" });
                  if (await handleDeleteResponse(res)) refresh();
                }}
              />
            ))}
            <CreateForm
              placeholder="新子分类名称"
              onCreate={async (name) => {
                await fetch("/api/subcategories", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name,
                    categoryId: subScopeCategory,
                    cityId: scopeCategory?.hasCityLayer ? subScopeCity : undefined,
                  }),
                });
                refresh();
              }}
            />
          </div>
        )}
      </section>

      <section className="mt-4 rounded-xl border border-zinc-200 bg-white p-3">
        <h2 className="text-sm font-medium text-zinc-700">标签</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {taxonomy.tags.map((tag) => (
            <span
              key={tag.id}
              className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600"
            >
              #{tag.name}
              <button
                type="button"
                onClick={async () => {
                  if (!confirm(`删除标签"${tag.name}"?(会从所有收藏里移除)`)) return;
                  await fetch(`/api/tags/${tag.id}`, { method: "DELETE" });
                  refresh();
                }}
                className="text-zinc-400"
              >
                ×
              </button>
            </span>
          ))}
          {taxonomy.tags.length === 0 && <p className="text-xs text-zinc-400">还没有标签</p>}
        </div>
      </section>
    </div>
  );
}
