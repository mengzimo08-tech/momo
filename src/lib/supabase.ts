import { createClient } from "@supabase/supabase-js";

let cachedClient: ReturnType<typeof createClient> | null = null;

function getClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  if (!cachedClient) {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false },
    });
  }
  return cachedClient;
}

export function isStorageConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

const bucket = () => process.env.SUPABASE_STORAGE_BUCKET || "collection-photos";

// 上传图片到 Supabase Storage,返回可以直接用于 <img src> 的公开地址
export async function uploadImage(
  file: Buffer,
  path: string,
  contentType: string
): Promise<{ url: string } | { error: string }> {
  const client = getClient();
  if (!client) {
    return { error: "图片存储未配置(缺少 SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)" };
  }

  const { error } = await client.storage.from(bucket()).upload(path, file, {
    contentType,
    upsert: true,
  });
  if (error) {
    return { error: error.message };
  }

  const { data } = client.storage.from(bucket()).getPublicUrl(path);
  return { url: data.publicUrl };
}

export async function deleteImage(path: string) {
  const client = getClient();
  if (!client) return;
  await client.storage.from(bucket()).remove([path]);
}

// 从公开 URL 反推出 storage 里的 path,用于删除 item 时一并清理图片
export function storagePathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${bucket()}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}
