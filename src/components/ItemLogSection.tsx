"use client";

import { useRef, useState } from "react";
import { uploadFile } from "@/lib/resizeImage";
import type { ItemLog } from "@/types";

function PhotoPicker({
  photos,
  onChange,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList) {
    setUploading(true);
    try {
      const urls = await Promise.all(Array.from(files).map((f) => uploadFile(f, "logs")));
      onChange([...photos, ...urls]);
    } catch (e) {
      alert(e instanceof Error ? e.message : "上传失败");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {photos.map((p, i) => (
          <div key={p} className="relative h-16 w-16 overflow-hidden rounded-lg bg-zinc-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((_, idx) => idx !== i))}
              className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/60 text-[10px] text-white"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-zinc-300 text-xl text-zinc-400"
        >
          {uploading ? "…" : "+"}
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function LogEntry({
  log,
  itemId,
  onUpdated,
  onDeleted,
}: {
  log: ItemLog;
  itemId: string;
  onUpdated: (log: ItemLog) => void;
  onDeleted: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(log.content);
  const [photos, setPhotos] = useState<string[]>(log.photos);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch(`/api/items/${itemId}/logs/${log.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, photos }),
    });
    setSaving(false);
    if (res.ok) {
      onUpdated(await res.json());
      setEditing(false);
    }
  }

  async function remove() {
    if (!confirm("删除这条体验记录?")) return;
    const res = await fetch(`/api/items/${itemId}/logs/${log.id}`, { method: "DELETE" });
    if (res.ok) onDeleted();
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-3">
      {editing ? (
        <div className="space-y-2">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-sm focus:outline-none"
          />
          <PhotoPicker photos={photos} onChange={setPhotos} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded-full bg-zinc-900 px-3 py-1 text-xs text-white"
            >
              保存
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-600"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <>
          {log.content && <p className="whitespace-pre-wrap text-sm text-zinc-800">{log.content}</p>}
          {log.photos.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {log.photos.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p} src={p} alt="" className="h-20 w-20 rounded-lg object-cover" />
              ))}
            </div>
          )}
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-zinc-400">
              {new Date(log.createdAt).toLocaleDateString("zh-CN")}
            </span>
            <div className="flex gap-3">
              <button type="button" onClick={() => setEditing(true)} className="text-xs text-zinc-500">
                编辑
              </button>
              <button type="button" onClick={remove} className="text-xs text-red-400">
                删除
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function ItemLogSection({
  itemId,
  initialLogs,
}: {
  itemId: string;
  initialLogs: ItemLog[];
}) {
  const [logs, setLogs] = useState(initialLogs);
  const [content, setContent] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function addLog() {
    if (!content.trim() && photos.length === 0) return;
    setSaving(true);
    const res = await fetch(`/api/items/${itemId}/logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim(), photos }),
    });
    setSaving(false);
    if (res.ok) {
      const log = await res.json();
      setLogs([log, ...logs]);
      setContent("");
      setPhotos([]);
    }
  }

  return (
    <div className="mt-6">
      <h2 className="mb-2 text-sm font-medium text-zinc-700">我的体验 / 打卡记录</h2>

      <div className="rounded-lg border border-zinc-200 bg-white p-3">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="买了/去了之后感觉怎么样?"
          rows={2}
          className="w-full rounded-lg border-none px-0 py-1 text-sm focus:outline-none"
        />
        <PhotoPicker photos={photos} onChange={setPhotos} />
        <button
          type="button"
          onClick={addLog}
          disabled={saving || (!content.trim() && photos.length === 0)}
          className="mt-2 rounded-full bg-zinc-900 px-3 py-1.5 text-xs text-white disabled:opacity-40"
        >
          {saving ? "保存中…" : "+ 添加记录"}
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {logs.map((log) => (
          <LogEntry
            key={log.id}
            log={log}
            itemId={itemId}
            onUpdated={(updated) => setLogs(logs.map((l) => (l.id === updated.id ? updated : l)))}
            onDeleted={() => setLogs(logs.filter((l) => l.id !== log.id))}
          />
        ))}
      </div>
    </div>
  );
}
