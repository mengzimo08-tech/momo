import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return Response.json(categories);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const hasCityLayer = Boolean(body?.hasCityLayer);

  if (!name) {
    return Response.json({ error: "分类名称不能为空" }, { status: 400 });
  }

  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) {
    return Response.json({ error: "已经有同名分类了" }, { status: 409 });
  }

  const count = await prisma.category.count();
  const category = await prisma.category.create({
    data: { name, hasCityLayer, sortOrder: count },
  });
  return Response.json(category, { status: 201 });
}
