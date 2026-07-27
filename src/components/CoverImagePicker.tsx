"use client";

import { useRef, useState } from "react";
import { uploadFile } from "@/lib/resizeImage";

export default function CoverImagePicker({
  coverImageUrl,
  onChange,
}: {
  coverImageUrl: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setUploading(true);
    setError("");
    try {
      const url = await uploadFile(file, "covers");
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "上传失败");
    } finally {
      setUploading(false);
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const item = Array.from(e.clipboardData.items).find((i) => i.type.startsWith("image/"));
    if (item) {
      const file = item.getAsFile();
      if (file) handleFile(file);
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-zinc-700">封面图</p>
      <div
        onPaste={handlePaste}
        tabIndex={0}
        className="relative flex min-h-[140px] w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-zinc-300 bg-zinc-50 focus:outline-none"
      >
        {coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverImageUrl} alt="封面预览" className="max-h-64 w-full object-contain" />
        ) : (
          <p className="px-4 py-8 text-center text-sm text-zinc-400">
            点击下方按钮上传,或者复制截图后点这里粘贴(Ctrl/Cmd+V)
          </p>
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm text-zinc-500">
            上传中…
          </div>
        )}
      </div>

      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700"
        >
          {coverImageUrl ? "更换图片" : "上传图片"}
        </button>
        {coverImageUrl && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm text-zinc-500"
          >
            移除
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
