import "dotenv/config";
import { existsSync } from "node:fs";
import path from "node:path";
import { prisma } from "../src/server/db";

type SeedVariant = {
  color: string;
  colorCode: string;
  stock: number;
};

type SeedProduct = {
  code: string;
  name: string;
  slug: string;
  description: string;
  specs: Record<string, string>;
  price: number;
  compareAtPrice?: number;
  categorySlug: string;
  isFeatured?: boolean;
  soldCount: number;
  imageFiles: string[];
  variants: SeedVariant[];
};

const categories = [
  {
    name: "جاکلیدی",
    slug: "keychains",
    image: "/images/products/keychain-leather-tag-1.jpg",
    sortOrder: 6,
  },
] as const;

const products: SeedProduct[] = [
  {
    code: "MN-501",
    name: "انگشتر پاپیون طلایی",
    slug: "ring-bow-gold",
    description:
      "انگشتر ظریف با طرح پاپیون و روکش طلایی؛ انتخابی شاد برای استایل روزمره. فرم سبک آن به‌راحتی با بقیهٔ اکسسوری‌ها ست می‌شود.",
    specs: { جنس: "استیل ضدزنگ", "روکش": "طلایی", "طرح": "پاپیون" },
    price: 240000,
    categorySlug: "rings",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["ring-bow-gold-1.jpg"],
    variants: [{ color: "طلایی", colorCode: "GD", stock: 14 }],
  },
  {
    code: "MN-502",
    name: "انگشتر قلب طلایی",
    slug: "ring-heart-gold",
    description:
      "انگشتر با طرح قلب و روکش طلایی؛ ظریف و مناسب استفادهٔ روزمره. فرم سادهٔ آن به‌تنهایی یا کنار انگشترهای دیگر خوب دیده می‌شود.",
    specs: { جنس: "استیل ضدزنگ", "روکش": "طلایی", "طرح": "قلب" },
    price: 220000,
    categorySlug: "rings",
    isFeatured: false,
    soldCount: 0,
    imageFiles: ["ring-heart-gold-1.jpg"],
    variants: [{ color: "طلایی", colorCode: "GD", stock: 16 }],
  },
  {
    code: "MN-503",
    name: "انگشتر پیچ طلایی",
    slug: "ring-wrap-gold",
    description:
      "انگشتر باز با فرم پیچ‌دار و روکش طلایی؛ ظاهر مینیمال و چشم‌گیر. طراحی قابل تنظیم آن برای استفادهٔ روزمره راحت است.",
    specs: { جنس: "استیل ضدزنگ", "روکش": "طلایی", سایز: "قابل تنظیم" },
    price: 260000,
    categorySlug: "rings",
    isFeatured: false,
    soldCount: 0,
    imageFiles: ["ring-wrap-gold-1.jpg"],
    variants: [{ color: "طلایی", colorCode: "GD", stock: 12 }],
  },
  {
    code: "MN-504",
    name: "گوشواره پاپیون قرمز",
    slug: "earrings-bow-red",
    description:
      "گوشوارهٔ طرح پاپیون با رنگ قرمز گرم و جزئیات ظریف. برای استایل‌های روزمره و دخترانه یک انتخاب پرانرژی است.",
    specs: { جنس: "آلیاژ فلز", رنگ: "قرمز", "طرح": "پاپیون" },
    price: 190000,
    categorySlug: "earrings",
    isFeatured: false,
    soldCount: 0,
    imageFiles: ["earrings-bow-red-1.jpg"],
    variants: [{ color: "قرمز", colorCode: "RD", stock: 16 }],
  },
  {
    code: "MN-505",
    name: "گوشواره پاپیون طلایی",
    slug: "earrings-bow-gold",
    description:
      "گوشوارهٔ پاپیونی با روکش طلایی و فرم ظریف. برای تیپ‌های ساده و شیک، جلوه‌ای ملایم و زنانه ایجاد می‌کند.",
    specs: { جنس: "استیل ضدزنگ", "روکش": "طلایی", "طرح": "پاپیون" },
    price: 290000,
    categorySlug: "earrings",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["earrings-bow-gold-1.jpg"],
    variants: [{ color: "طلایی", colorCode: "GD", stock: 10 }],
  },
  {
    code: "MN-506",
    name: "گوشواره حلقه‌ای قلب قرمز",
    slug: "earrings-heart-red",
    description:
      "گوشوارهٔ حلقه‌ای با آویز قلب قرمز و جلوه‌ای دلنشین. برای ست‌شدن با لباس‌های ساده و اضافه‌کردن یک نقطهٔ رنگی مناسب است.",
    specs: { جنس: "آلیاژ فلز", رنگ: "قرمز و طلایی", "طرح": "قلب" },
    price: 340000,
    categorySlug: "earrings",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["earrings-heart-red-1.jpg"],
    variants: [{ color: "قرمز", colorCode: "RD", stock: 18 }],
  },
  {
    code: "MN-507",
    name: "گردنبند حرف طلایی",
    slug: "necklace-initial-gold",
    description:
      "گردنبند ظریف با آویز حرف و روکش طلایی؛ مناسب استفادهٔ روزمره و لایه‌ای کردن. طراحی سادهٔ آن به‌راحتی با استایل‌های مختلف هماهنگ می‌شود.",
    specs: { جنس: "استیل ضدزنگ", "روکش": "طلایی", "طرح": "حرف" },
    price: 460000,
    categorySlug: "necklaces",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["necklace-initial-gold-1.jpg"],
    variants: [{ color: "طلایی", colorCode: "GD", stock: 15 }],
  },
  {
    code: "MN-508",
    name: "گردنبند آویز لاله",
    slug: "necklace-tulip-pendant",
    description:
      "گردنبند با آویز لاله و روکش طلایی؛ ظریف و چشم‌نواز برای استفادهٔ روزمره. فرم گل‌دار آن حس لطیفی به استایل می‌دهد.",
    specs: { جنس: "استیل ضدزنگ", "روکش": "طلایی", "طرح": "لاله" },
    price: 520000,
    categorySlug: "necklaces",
    isFeatured: false,
    soldCount: 0,
    imageFiles: ["necklace-tulip-pendant-1.jpg"],
    variants: [{ color: "طلایی", colorCode: "GD", stock: 11 }],
  },
  {
    code: "MN-509",
    name: "ست گردنبند و گوشواره قطره‌ای",
    slug: "set-drop-gold",
    description:
      "ست هماهنگ گردنبند و گوشواره با فرم قطره‌ای و روکش طلایی. برای زمانی که یک ست آماده و یکدست می‌خواهید انتخابی ساده و شیک است.",
    specs: { جنس: "استیل ضدزنگ", "روکش": "طلایی", شامل: "گردنبند و گوشواره" },
    price: 790000,
    compareAtPrice: 920000,
    categorySlug: "necklaces",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["set-drop-gold-1.jpg"],
    variants: [{ color: "طلایی", colorCode: "GD", stock: 10 }],
  },
  {
    code: "MN-510",
    name: "عینک آفتابی بیضی لاک‌پشتی",
    slug: "sunglasses-oval-tortoise",
    description:
      "عینک آفتابی با فرم بیضی و فریم لاک‌پشتی؛ ظاهری گرم و کلاسیک. برای استفادهٔ روزمره در روزهای آفتابی انتخابی راحت و شیک است.",
    specs: { فریم: "استات", رنگ: "لاک‌پشتی", فرم: "بیضی" },
    price: 1290000,
    categorySlug: "sunglasses",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["sunglasses-oval-tortoise-1.jpg", "sunglasses-oval-tortoise-2.jpg"],
    variants: [{ color: "لاک‌پشتی", colorCode: "TR", stock: 9 }],
  },
  {
    code: "MN-511",
    name: "عینک آفتابی بیضی قاب فلزی",
    slug: "sunglasses-oval-metal",
    description:
      "عینک آفتابی بیضی با قاب فلزی و طراحی مینیمال. سبک بودن و فرم سادهٔ آن برای استایل‌های روزمره مناسب است.",
    specs: { فریم: "فلز", فرم: "بیضی", "سبک": "مینیمال" },
    price: 1450000,
    categorySlug: "sunglasses",
    isFeatured: false,
    soldCount: 0,
    imageFiles: ["sunglasses-oval-metal-1.jpg"],
    variants: [{ color: "نقره‌ای", colorCode: "SL", stock: 8 }],
  },
  {
    code: "MN-512",
    name: "ساعت بند چرمی زرشکی",
    slug: "watch-leather-burgundy",
    description:
      "ساعت مچی با بند چرمی زرشکی و صفحهٔ ساده؛ ترکیبی گرم و شیک برای استفادهٔ روزانه. بند چرمی آن حس کلاسیک و راحتی دارد.",
    specs: { بند: "چرمی", رنگ: "زرشکی", "سبک": "کلاسیک" },
    price: 1690000,
    categorySlug: "accessories",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["watch-leather-burgundy-1.jpg"],
    variants: [{ color: "زرشکی", colorCode: "BG", stock: 10 }],
  },
  {
    code: "MN-513",
    name: "ساعت مستطیلی بند چرمی",
    slug: "watch-tank-leather",
    description:
      "ساعت مچی با قاب مستطیلی و بند چرمی؛ ظاهری مرتب و مینیمال. برای استایل‌های رسمی و روزمره به‌راحتی ست می‌شود.",
    specs: { بند: "چرمی", فرم: "مستطیلی", "سبک": "مینیمال" },
    price: 1890000,
    categorySlug: "accessories",
    isFeatured: false,
    soldCount: 0,
    imageFiles: ["watch-tank-leather-1.jpg"],
    variants: [{ color: "قهوه‌ای", colorCode: "BR", stock: 8 }],
  },
  {
    code: "MN-514",
    name: "کیف دوشی هوبو قهوه‌ای",
    slug: "bag-hobo-brown",
    description:
      "کیف دوشی هوبو با رنگ قهوه‌ای و فرم نرم؛ مناسب استفادهٔ روزمره. فضای داخلی مناسب و بند راحت آن را برای همراهی روزانه کاربردی می‌کند.",
    specs: { جنس: "چرم مصنوعی", رنگ: "قهوه‌ای", مدل: "هوبو" },
    price: 2390000,
    categorySlug: "accessories",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["bag-hobo-brown-1.jpg", "bag-hobo-brown-2.jpg"],
    variants: [{ color: "قهوه‌ای", colorCode: "BR", stock: 12 }],
  },
  {
    code: "MN-515",
    name: "ست گیره‌ی مو کلاچ",
    slug: "hair-clip-claw-set",
    description:
      "ست گیرهٔ مو کلاچ در رنگ‌های ملایم و کاربردی برای جمع‌کردن مو. طراحی سادهٔ آن برای استفادهٔ روزمره و استایل‌های راحت مناسب است.",
    specs: { نوع: "گیره کلاچ", "تعداد": "ست", "کاربری": "روزمره" },
    price: 260000,
    categorySlug: "accessories",
    isFeatured: false,
    soldCount: 0,
    imageFiles: ["hair-clip-claw-set-1.jpg"],
    variants: [{ color: "چند رنگ", colorCode: "MX", stock: 20 }],
  },
  {
    code: "MN-516",
    name: "جاکلیدی چرمی بندی",
    slug: "keychain-leather-strap",
    description:
      "جاکلیدی چرمی با بند کوتاه و جزئیات فلزی؛ جمع‌وجور و کاربردی برای استفادهٔ روزمره. طراحی سادهٔ آن برای هدیه دادن هم مناسب است.",
    specs: { جنس: "چرم مصنوعی", "نوع": "بندی", "کاربری": "جاکلیدی" },
    price: 150000,
    categorySlug: "keychains",
    isFeatured: false,
    soldCount: 0,
    imageFiles: ["keychain-leather-strap-1.jpg"],
    variants: [{ color: "قهوه‌ای", colorCode: "BR", stock: 18 }],
  },
  {
    code: "MN-517",
    name: "جاکلیدی چرمی پلاک‌دار",
    slug: "keychain-leather-tag",
    description:
      "جاکلیدی چرمی با پلاک فلزی و فرم مینیمال؛ مناسب کلیدها یا کیف. ساختار سادهٔ آن استفادهٔ روزمره را راحت می‌کند.",
    specs: { جنس: "چرم مصنوعی", "نوع": "پلاک‌دار", "کاربری": "جاکلیدی" },
    price: 170000,
    categorySlug: "keychains",
    isFeatured: true,
    soldCount: 0,
    imageFiles: ["keychain-leather-tag-1.jpg"],
    variants: [{ color: "قهوه‌ای", colorCode: "BR", stock: 16 }],
  },
];

const collectionAdds: Array<{ collectionSlug: string; productSlugs: string[] }> = [
  {
    collectionSlug: "new-arrivals",
    productSlugs: [
      "ring-bow-gold",
      "ring-heart-gold",
      "ring-wrap-gold",
      "earrings-bow-red",
      "earrings-bow-gold",
      "earrings-heart-red",
      "necklace-initial-gold",
      "necklace-tulip-pendant",
      "set-drop-gold",
      "sunglasses-oval-tortoise",
      "sunglasses-oval-metal",
      "watch-leather-burgundy",
      "watch-tank-leather",
      "bag-hobo-brown",
      "hair-clip-claw-set",
      "keychain-leather-strap",
      "keychain-leather-tag",
    ],
  },
  {
    collectionSlug: "gifts",
    productSlugs: [
      "ring-bow-gold",
      "ring-wrap-gold",
      "keychain-leather-strap",
      "keychain-leather-tag",
      "set-necklace-earrings",
    ],
  },
];

const lookSeeds: Array<{ productSlug: string; lookProductSlugs: string[] }> = [
  {
    productSlug: "set-drop-gold",
    lookProductSlugs: ["necklace-tulip-pendant", "earrings-bow-gold", "ring-wrap-gold"],
  },
  {
    productSlug: "bag-hobo-brown",
    lookProductSlugs: ["watch-leather-burgundy", "earrings-heart-red", "necklace-initial-gold"],
  },
  {
    productSlug: "sunglasses-oval-tortoise",
    lookProductSlugs: ["earrings-bow-gold", "ring-bow-gold", "hair-clip-claw-set"],
  },
  {
    productSlug: "watch-tank-leather",
    lookProductSlugs: ["ring-heart-gold", "necklace-initial-gold"],
  },
];

function imageUrl(fileName: string): string {
  return `/images/products/${fileName}`;
}

async function ensureImages(productId: string, productName: string, files: string[]) {
  const existingCount = await prisma.productImage.count({ where: { productId } });
  if (existingCount > 0) {
    return { created: 0, skipped: files.length };
  }

  const data = files
    .map((file, index) => ({ file, index }))
    .filter(({ file }) => existsSync(path.join(process.cwd(), "public", "images", "products", file)))
    .map(({ file, index }) => ({
      productId,
      url: imageUrl(file),
      alt: productName,
      sortOrder: index,
    }));

  if (data.length === 0) return { created: 0, skipped: 0 };

  await prisma.productImage.createMany({ data });
  return { created: data.length, skipped: 0 };
}

async function main() {
  const summary = {
    categoriesCreated: 0,
    categoriesUpdated: 0,
    productsCreated: 0,
    productsUpdated: 0,
    productsSkippedAsDuplicate: 0,
    imagesCreated: 0,
    collectionLinksCreated: 0,
    looksCreated: 0,
  };

  for (const category of categories) {
    const existing = await prisma.category.findUnique({ where: { slug: category.slug } });
    if (existing) {
      await prisma.category.update({
        where: { id: existing.id },
        data: { name: category.name, image: category.image, sortOrder: category.sortOrder },
      });
      summary.categoriesUpdated += 1;
    } else {
      await prisma.category.create({ data: category });
      summary.categoriesCreated += 1;
    }
  }

  const categoryIds = new Map<string, string>();
  const allCategories = await prisma.category.findMany({ select: { id: true, slug: true } });
  for (const c of allCategories) categoryIds.set(c.slug, c.id);

  // Handle existing imageless products that the incoming products duplicate.
  const existingSet = await prisma.product.findUnique({
    where: { slug: "set-necklace-earrings" },
    select: { id: true, name: true },
  });
  if (existingSet) {
    const res = await ensureImages(existingSet.id, existingSet.name, ["set-drop-gold-1.jpg"]);
    summary.imagesCreated += res.created;
  }

  const existingSmallGoldRing = await prisma.product.findFirst({
    where: { name: "انگشتر طلایی کوچک" },
    select: { id: true, name: true, slug: true },
  });
  if (existingSmallGoldRing) {
    const res = await ensureImages(existingSmallGoldRing.id, existingSmallGoldRing.name, ["ring-heart-gold-1.jpg"]);
    summary.imagesCreated += res.created;
  }

  const skipProductSlugs = new Set<string>();
  if (existingSet) {
    // set-drop-gold duplicates the existing "ست گردنبند و گوشواره".
    skipProductSlugs.add("set-drop-gold");
  }
  if (existingSmallGoldRing) {
    // ring-heart-gold duplicates the existing "انگشتر طلایی کوچک".
    skipProductSlugs.add("ring-heart-gold");
  }

  const productIds = new Map<string, string>();
  const existingProducts = await prisma.product.findMany({ select: { id: true, slug: true } });
  for (const p of existingProducts) productIds.set(p.slug, p.id);

  for (const product of products) {
    if (skipProductSlugs.has(product.slug)) {
      summary.productsSkippedAsDuplicate += 1;
      // Make the existing product's id available for look/collection wiring when possible.
      if (product.slug === "set-drop-gold" && existingSet) {
        productIds.set("set-drop-gold", existingSet.id);
        productIds.set("set-necklace-earrings", existingSet.id);
      }
      if (product.slug === "ring-heart-gold" && existingSmallGoldRing) {
        productIds.set("ring-heart-gold", existingSmallGoldRing.id);
      }
      continue;
    }

    const categoryId = categoryIds.get(product.categorySlug);
    if (!categoryId) {
      throw new Error(`Unknown category: ${product.categorySlug}`);
    }

    const data = {
      name: product.name,
      slug: product.slug,
      description: product.description,
      specs: product.specs,
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? null,
      categoryId,
      isFeatured: product.isFeatured ?? false,
      isActive: true,
      soldCount: product.soldCount,
    };

    const existing = await prisma.product.findUnique({ where: { slug: product.slug }, select: { id: true } });
    const row = existing
      ? await prisma.product.update({ where: { id: existing.id }, data, select: { id: true } })
      : await prisma.product.create({ data, select: { id: true } });

    if (existing) summary.productsUpdated += 1;
    else summary.productsCreated += 1;

    productIds.set(product.slug, row.id);

    const imgRes = await ensureImages(row.id, product.name, product.imageFiles);
    summary.imagesCreated += imgRes.created;

    for (const variant of product.variants) {
      const sku = `${product.code}-${variant.colorCode}`;
      await prisma.productVariant.upsert({
        where: { sku },
        update: {
          productId: row.id,
          color: variant.color,
          model: null,
          stock: variant.stock,
        },
        create: {
          productId: row.id,
          sku,
          color: variant.color,
          model: null,
          stock: variant.stock,
        },
      });
    }
  }

  // Additive collection memberships (do not remove existing members).
  for (const entry of collectionAdds) {
    const collection = await prisma.collection.findUnique({
      where: { slug: entry.collectionSlug },
      select: { id: true, products: { select: { id: true, slug: true } } },
    });
    if (!collection) continue;

    const existingIds = new Set(collection.products.map((p) => p.id));
    for (const slug of entry.productSlugs) {
      const productId = productIds.get(slug);
      if (!productId || existingIds.has(productId)) continue;

      await prisma.collection.update({
        where: { id: collection.id },
        data: { products: { connect: { id: productId } } },
      });
      existingIds.add(productId);
      summary.collectionLinksCreated += 1;
    }
  }

  // Idempotent looks (upsert by composite id).
  for (const look of lookSeeds) {
    const productId = productIds.get(look.productSlug);
    if (!productId) continue;

    const lookIds = look.lookProductSlugs
      .map((slug) => productIds.get(slug))
      .filter((id): id is string => Boolean(id) && id !== productId)
      .slice(0, 4);

    for (let index = 0; index < lookIds.length; index += 1) {
      const lookProductId = lookIds[index];
      const existing = await prisma.productLook.findUnique({
        where: { productId_lookProductId: { productId, lookProductId } },
        select: { productId: true },
      });

      await prisma.productLook.upsert({
        where: { productId_lookProductId: { productId, lookProductId } },
        update: { position: index },
        create: { productId, lookProductId, position: index },
      });

      if (!existing) summary.looksCreated += 1;
    }
  }

  console.log(JSON.stringify(summary));
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
