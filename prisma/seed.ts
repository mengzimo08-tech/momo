import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const CATEGORIES: { name: string; hasCityLayer: boolean }[] = [
  { name: "攻略", hasCityLayer: true },
  { name: "家居", hasCityLayer: false },
  { name: "美妆", hasCityLayer: false },
  { name: "衣服配饰", hasCityLayer: false },
  { name: "拍照模版", hasCityLayer: false },
];

// 攻略下常见的子分类,示例城市"曼彻斯特"先建好这几个,后面可以自己在管理页增删改
const GUIDE_SUBCATEGORIES = ["City Walk", "咖啡店", "Vintage 店", "吃喝", "住宿", "拍照点"];

async function main() {
  for (const [i, c] of CATEGORIES.entries()) {
    await prisma.category.upsert({
      where: { name: c.name },
      update: {},
      create: { name: c.name, hasCityLayer: c.hasCityLayer, sortOrder: i },
    });
  }
  console.log(`已写入 ${CATEGORIES.length} 个大分类`);

  const guide = await prisma.category.findUnique({ where: { name: "攻略" } });
  if (guide) {
    const manchester = await prisma.city.upsert({
      where: { name: "曼彻斯特" },
      update: {},
      create: { name: "曼彻斯特" },
    });

    for (const [i, name] of GUIDE_SUBCATEGORIES.entries()) {
      await prisma.subcategory.upsert({
        where: { categoryId_cityId_name: { categoryId: guide.id, cityId: manchester.id, name } },
        update: {},
        create: { name, categoryId: guide.id, cityId: manchester.id, sortOrder: i },
      });
    }
    console.log(`已为"曼彻斯特"写入 ${GUIDE_SUBCATEGORIES.length} 个示例子分类`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
