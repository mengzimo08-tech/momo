import type { Category, City, Subcategory, Tag, Item, ItemLog } from "@/generated/prisma/client";

export type { Category, City, Subcategory, Tag, Item, ItemLog };

export type ItemWithRelations = Item & {
  category: Category;
  city: City | null;
  subcategory: Subcategory | null;
  tags: { tag: Tag }[];
  _count?: { logs: number };
};

export type ItemDetail = ItemWithRelations & {
  logs: ItemLog[];
};

export type Taxonomy = {
  categories: Category[];
  cities: City[];
  subcategories: Subcategory[];
  tags: Tag[];
};
