export default function SearchBox({ defaultValue }: { defaultValue: string }) {
  return (
    <form action="/" method="GET" className="flex gap-2">
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="搜标题 / 标签 / 分类 / 城市"
        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm focus:border-zinc-500 focus:outline-none"
      />
      <button
        type="submit"
        className="shrink-0 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white"
      >
        搜索
      </button>
    </form>
  );
}
