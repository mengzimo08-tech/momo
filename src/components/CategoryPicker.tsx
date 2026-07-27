"use client";

import { useState } from "react";
import type { Taxonomy } from "@/types";

type Value = {
  categoryId?: string;
  cityId?: string;
  subcategoryId?: string;
};

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm ${
        active
          ? "border-zinc-900 bg-zinc-900 text-white"
          : "border-zinc-300 bg-white text-zinc-700"
      }`}
    >
      {children}
    </button>
  );
}

function InlineCreate({
  placeholder,
  onCreate,
  extra,
}: {
  placeholder: string;
  onCreate: (name: string) => Promise<void>;
  extra?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full border border-dashed border-zinc-300 px-3 py-1.5 text-sm text-zinc-500"
      >
        + 新建
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={placeholder}
        className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm focus:outline-none"
      />
      {extra}
      <button
        type="button"
        disabled={!name.trim() || saving}
        onClick={async () => {
          setSaving(true);
          await onCreate(name.trim());
          setSaving(false);
          setName("");
          setOpen(false);
        }}
        className="rounded-full bg-zinc-900 px-3 py-1.5 text-sm text-white disabled:opacity-40"
      >
        确定
      </button>
      <button type="button" onClick={() => setOpen(false)} className="text-sm text-zinc-400">
        取消
      </button>
    </div>
  );
}

export default function CategoryPicker({
  taxonomy,
  value,
  onChange,
  onTaxonomyChange,
}: {
  taxonomy: Taxonomy;
  value: Value;
  onChange: (value: Value) => void;
  onTaxonomyChange: (updater: (t: Taxonomy) => Taxonomy) => void;
}) {
  const [newCategoryHasCity, setNewCategoryHasCity] = useState(false);

  const selectedCategory = taxonomy.categories.find((c) => c.id === value.categoryId);

  const subcategories = taxonomy.subcategories.filter((s) => {
    if (s.categoryId !== value.categoryId) return false;
    if (selectedCategory?.hasCityLayer) return s.cityId === value.cityId;
    return s.cityId === null;
  });

  async function createCategory(name: string) {
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, hasCityLayer: newCategoryHasCity }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error || "创建失败");
    onTaxonomyChange((t) => ({ ...t, categories: [...t.categories, data] }));
    onChange({ categoryId: data.id, cityId: undefined, subcategoryId: undefined });
  }

  async function createCity(name: string) {
    const res = await fetch("/api/cities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error || "创建失败");
    onTaxonomyChange((t) =>
      t.cities.some((c) => c.id === data.id) ? t : { ...t, cities: [...t.cities, data] }
    );
    onChange({ ...value, cityId: data.id, subcategoryId: undefined });
  }

  async function createSubcategory(name: string) {
    const res = await fetch("/api/subcategories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        categoryId: value.categoryId,
        cityId: selectedCategory?.hasCityLayer ? value.cityId : undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error || "创建失败");
    onTaxonomyChange((t) =>
      t.subcategories.some((s) => s.id === data.id)
        ? t
        : { ...t, subcategories: [...t.subcategories, data] }
    );
    onChange({ ...value, subcategoryId: data.id });
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-1.5 text-sm font-medium text-zinc-700">大分类</p>
        <div className="flex flex-wrap gap-2">
          {taxonomy.categories.map((c) => (
            <Chip
              key={c.id}
              active={value.categoryId === c.id}
              onClick={() => onChange({ categoryId: c.id, cityId: undefined, subcategoryId: undefined })}
            >
              {c.name}
            </Chip>
          ))}
          <InlineCreate
            placeholder="新分类名称"
            onCreate={createCategory}
            extra={
              <label className="flex items-center gap-1 text-xs text-zinc-500">
                <input
                  type="checkbox"
                  checked={newCategoryHasCity}
                  onChange={(e) => setNewCategoryHasCity(e.target.checked)}
                />
                按城市分
              </label>
            }
          />
        </div>
      </div>

      {selectedCategory?.hasCityLayer && (
        <div>
          <p className="mb-1.5 text-sm font-medium text-zinc-700">城市</p>
          <div className="flex flex-wrap gap-2">
            {taxonomy.cities.map((city) => (
              <Chip
                key={city.id}
                active={value.cityId === city.id}
                onClick={() => onChange({ ...value, cityId: city.id, subcategoryId: undefined })}
              >
                {city.name}
              </Chip>
            ))}
            <InlineCreate placeholder="新城市名称" onCreate={createCity} />
          </div>
        </div>
      )}

      {value.categoryId && (!selectedCategory?.hasCityLayer || value.cityId) && (
        <div>
          <p className="mb-1.5 text-sm font-medium text-zinc-700">子分类(可选)</p>
          <div className="flex flex-wrap gap-2">
            {subcategories.map((s) => (
              <Chip
                key={s.id}
                active={value.subcategoryId === s.id}
                onClick={() =>
                  onChange({
                    ...value,
                    subcategoryId: value.subcategoryId === s.id ? undefined : s.id,
                  })
                }
              >
                {s.name}
              </Chip>
            ))}
            <InlineCreate placeholder="新子分类名称" onCreate={createSubcategory} />
          </div>
        </div>
      )}
    </div>
  );
}
