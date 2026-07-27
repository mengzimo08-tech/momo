import { isStorageConfigured, uploadImage } from "@/lib/supabase";

const MAX_SIZE = 8 * 1024 * 1024; // 8MB
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(request: Request) {
  if (!isStorageConfigured()) {
    return Response.json(
      { error: "图片存储未配置,请先在环境变量里设置 Supabase 相关参数" },
      { status: 503 }
    );
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  const prefix = typeof formData?.get("prefix") === "string" ? String(formData.get("prefix")) : "uploads";

  if (!(file instanceof File)) {
    return Response.json({ error: "没收到图片文件" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return Response.json({ error: "图片太大了,最大 8MB" }, { status: 400 });
  }
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return Response.json({ error: "只支持 jpg/png/webp/gif 格式" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const path = `${prefix}/${crypto.randomUUID()}.${ext}`;

  const result = await uploadImage(buffer, path, file.type);
  if ("error" in result) {
    return Response.json({ error: result.error }, { status: 500 });
  }

  return Response.json({ url: result.url });
}
