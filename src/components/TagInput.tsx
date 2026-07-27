"use client";

import { useState } from "react";

export default function TagInput({
  tags,
  onChange,
  suggestions = [],
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
}) {
  const [input, setInput] = useState("");

  function addTag(raw: string) {
    const name = raw.trim().replace(/^#/, "");
    if (!name || tags.includes(name)) return;
    onChange([...tags, name]);
    setInput("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === "," || e.key === "、") {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && !input && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  }

  const filteredSuggestions = suggestions.filter(
    (s) => !tags.includes(s) && (input === "" || s.includes(input))
  );

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-zinc-300 bg-white p-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-700"
          >
            #{tag}
            <button
              type="button"
              onClick={() => onChange(tags.filter((t) => t !== tag))}
              className="text-zinc-400"
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => addTag(input)}
          placeholder={tags.length === 0 ? "输入标签,回车确认" : ""}
          className="min-w-[80px] flex-1 border-none px-1 py-1 text-sm focus:outline-none"
        />
      </div>
      {input && filteredSuggestions.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1.5">
          {filteredSuggestions.slice(0, 6).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addTag(s)}
              className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-500"
            >
              #{s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
