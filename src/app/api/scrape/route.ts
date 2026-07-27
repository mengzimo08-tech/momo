import * as cheerio from "cheerio";

const TIMEOUT_MS = 6000;
const UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

function resolveUrl(maybeRelative: string, base: string) {
  try {
    return new URL(maybeRelative, base).toString();
  } catch {
    return maybeRelative;
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url.trim() : "";

  if (!url || !/^https?:\/\//i.test(url)) {
    return Response.json({ error: "链接格式不对" }, { status: 400 });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (!res.ok) {
      return Response.json({ error: `抓取失败(状态码 ${res.status}),请手动填写` });
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) {
      return Response.json({ error: "这个链接不是网页,请手动填写" });
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    const title =
      $('meta[property="og:title"]').attr("content")?.trim() ||
      $('meta[name="twitter:title"]').attr("content")?.trim() ||
      $("title").first().text().trim() ||
      "";

    let image =
      $('meta[property="og:image"]').attr("content")?.trim() ||
      $('meta[property="og:image:secure_url"]').attr("content")?.trim() ||
      $('meta[name="twitter:image"]').attr("content")?.trim() ||
      "";

    if (image) {
      image = resolveUrl(image, res.url || url);
    }

    if (!title && !image) {
      return Response.json({ error: "没抓到标题和封面,请手动填写" });
    }

    return Response.json({ title, image });
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "AbortError";
    return Response.json({
      error: timedOut ? "抓取超时,请手动填写" : "抓取失败,请手动填写",
    });
  } finally {
    clearTimeout(timer);
  }
}
