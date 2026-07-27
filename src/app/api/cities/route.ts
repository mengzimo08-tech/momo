import { prisma } from "@/lib/prisma";

export async function GET() {
  const cities = await prisma.city.findMany({ orderBy: { name: "asc" } });
  return Response.json(cities);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";

  if (!name) {
    return Response.json({ error: "城市名称不能为空" }, { status: 400 });
  }

  const existing = await prisma.city.findUnique({ where: { name } });
  if (existing) {
    return Response.json(existing, { status: 200 });
  }

  const city = await prisma.city.create({ data: { name } });
  return Response.json(city, { status: 201 });
}
