import "dotenv/config";
import { existsSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { hash } from "bcryptjs";
import { prisma } from "../src/server/db";

type SeedVariant = {
  color: string;
  colorCode: string;
  model?: string;
  stock: number;
};

type SeedProduct = {
  code: string;
  name: string;
  slug: string;
  legacySlug?: string;
  description: string;
  specs: Record<string, string>;
  price: number;
  compareAtPrice?: number;
  categorySlug: string;
  isFeatured?: boolean;
  soldCount: number;
  image?: string;
  variants: SeedVariant[];
};

type SeedCollection = {
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  productSlugs: string[];
};

type SeedCategory = {
  name: string;
  slug: string;
  image: string;
  sortOrder: number;
};

const categories: SeedCategory[] = [
  {
    name: "انگشتر",
    slug: "rings",
    image: "/images/categories/category-rings.jpg",
    sortOrder: 1,
  },
  {
    name: "گوشواره",
    slug: "earrings",
    image: "/images/categories/category-earrings.jpg",
    sortOrder: 2,
  },
  {
    name: "گردنبند",
    slug: "necklaces",
    image: "/images/categories/category-necklaces.jpg",
    sortOrder: 3,
  },
  {
    name: "عینک آفتابی",
    slug: "sunglasses",
    image: "/images/categories/category-sunglass.jpg",
    sortOrder: 4,
  },
  {
    name: "اکسسوری",
    slug: "accessories",
    image: "",
    sortOrder: 5,
  },
  {
    name: "جاکلیدی",
    slug: "keychains",
    image: "/images/products/keychain-leather-tag-1.jpg",
    sortOrder: 6,
  },
];

// Previous seed slugs, renamed in place so re-running the seed does not leave
// duplicate categories behind.
const categorySlugAliases: Record<string, string> = {
  rings: "steel-jewelry",
  earrings: "costume-jewelry",
  sunglasses: "glasses",
};

const products: SeedProduct[] = [
  {
    code: "MN-101",
    name: "ست گردنبند استیل",
    slug: "necklace-steel-gold",
    description:
      "ست دو گردنبند استیل با آبکاری طلایی؛ هماهنگ، سبک و مناسب استفادهٔ روزمره.",
    specs: {
      جنس: "استیل ضدزنگ",
      آبکاری: "طلایی",
      شامل: "دو گردنبند",
      طول: "۴۰ و ۴۵ سانتی‌متر",
      "بسته‌بندی": "جعبهٔ هدیه",
    },
    price: 1280000,
    compareAtPrice: 1590000,
    categorySlug: "necklaces",
    isFeatured: true,
    soldCount: 148,
    image: "/images/products/product.jpg",
    variants: [
      { color: "طلایی", colorCode: "GD", stock: 12 },
      { color: "نقره‌ای", colorCode: "SL", stock: 7 },
    ],
  },
  {
    code: "MN-102",
    name: "گردنبند لایه‌ای استیل",
    slug: "necklace-steel-layered",
    legacySlug: "bracelet-steel-stone",
    description:
      "گردنبند سه‌لایهٔ استیل با آبکاری نقره‌ای؛ طراحی سبک و روزمره برای استایل مینیمال.",
    specs: {
      جنس: "استیل ضدزنگ",
      آبکاری: "نقره‌ای",
      "تعداد لایه": "۳",
      طول: "۴۵ سانتی‌متر",
      وزن: "۱۰ گرم",
    },
    price: 980000,
    categorySlug: "necklaces",
    isFeatured: true,
    soldCount: 96,
    image: "/images/products/product1.jpg",
    variants: [
      { color: "طلایی", colorCode: "GD", stock: 9 },
      { color: "نقره‌ای", colorCode: "SL", stock: 4 },
      { color: "رزگلد", colorCode: "RG", stock: 6 },
    ],
  },
  {
    code: "MN-103",
    name: "انگشتر استیل مینیمال",
    slug: "ring-steel-minimal",
    description:
      "انگشتر ساده و قابل تنظیم با جنس استیل؛ گزینه‌ای بی‌زمان برای استفادهٔ هر روز.",
    specs: {
      جنس: "استیل ضدزنگ",
      سایز: "قابل تنظیم",
      وزن: "۵ گرم",
    },
    price: 620000,
    categorySlug: "rings",
    soldCount: 210,
    variants: [
      { color: "طلایی", colorCode: "GD", stock: 18 },
      { color: "نقره‌ای", colorCode: "SL", stock: 11 },
    ],
  },
  {
    code: "MN-104",
    name: "گوشواره حلقه‌ای استیل",
    slug: "earrings-steel-hoop",
    description:
      "گوشوارهٔ حلقه‌ای سبک با آبکاری مقاوم؛ مناسب استفادهٔ روزمره و مهمانی.",
    specs: {
      جنس: "استیل ضدزنگ",
      قطر: "۳ سانتی‌متر",
      وزن: "۶ گرم",
    },
    price: 540000,
    compareAtPrice: 690000,
    categorySlug: "earrings",
    soldCount: 320,
    variants: [
      { color: "طلایی", colorCode: "GD", stock: 25 },
      { color: "نقره‌ای", colorCode: "SL", stock: 14 },
    ],
  },
  {
    code: "MC-201",
    name: "گوشواره مروارید مصنوعی",
    slug: "earrings-pearl",
    description:
      "گوشوارهٔ مرواریدی با ظاهری ظریف و کلاسیک؛ انتخابی مناسب برای مهمانی و هدیه.",
    specs: {
      جنس: "برنج با آبکاری طلا",
      مروارید: "مصنوعی",
      وزن: "۴ گرم",
    },
    price: 390000,
    categorySlug: "earrings",
    isFeatured: true,
    soldCount: 275,
    variants: [
      { color: "طلایی", colorCode: "GD", stock: 30 },
      { color: "نقره‌ای", colorCode: "SL", stock: 16 },
    ],
  },
  {
    code: "MC-202",
    name: "گردنبند لایه‌ای طلایی",
    slug: "necklace-layered-gold",
    description:
      "گردنبند سه‌لایه با آبکاری طلایی و طراحی روز؛ جلوه‌ای ساده و در عین حال چشم‌نواز.",
    specs: {
      جنس: "برنج با آبکاری طلا",
      "تعداد لایه": "۳",
      طول: "۴۰ سانتی‌متر",
    },
    price: 460000,
    categorySlug: "necklaces",
    soldCount: 132,
    variants: [{ color: "طلایی", colorCode: "GD", stock: 21 }],
  },
  {
    code: "MC-203",
    name: "دستبند بافت رزگلد",
    slug: "bracelet-rosegold",
    description:
      "دستبند بافت با آبکاری رزگلد و بند قابل تنظیم؛ مناسب استایل‌های روزمره.",
    specs: {
      جنس: "برنج با آبکاری رزگلد",
      طول: "۱۶ سانتی‌متر",
      وزن: "۹ گرم",
    },
    price: 350000,
    categorySlug: "accessories",
    soldCount: 88,
    variants: [{ color: "رزگلد", colorCode: "RG", stock: 6 }],
  },
  {
    code: "MC-204",
    name: "ست گردنبند و گوشواره",
    slug: "set-necklace-earrings",
    description:
      "ست هماهنگ گردنبند و گوشواره با طراحی ظریف؛ گزینه‌ای آماده برای هدیه.",
    specs: {
      جنس: "برنج با آبکاری طلا",
      شامل: "گردنبند و گوشواره",
      "طول گردنبند": "۴۲ سانتی‌متر",
    },
    price: 720000,
    compareAtPrice: 890000,
    categorySlug: "necklaces",
    isFeatured: true,
    soldCount: 64,
    image: "/images/products/set-drop-gold-1.jpg",
    variants: [{ color: "طلایی", colorCode: "GD", stock: 8 }],
  },
  {
    code: "MG-301",
    name: "عینک آفتابی مستطیلی",
    slug: "sunglasses-rectangle",
    description:
      "عینک آفتابی با فریم مستطیلی و عدسی UV400؛ همراه با کیف و دستمال مخصوص.",
    specs: {
      فریم: "استات",
      عدسی: "UV400",
      عرض: "۱۴ سانتی‌متر",
      شامل: "کیف و دستمال",
    },
    price: 1450000,
    categorySlug: "sunglasses",
    isFeatured: true,
    soldCount: 73,
    variants: [
      { color: "مشکی", colorCode: "BK", stock: 6 },
      { color: "قهوه‌ای", colorCode: "BR", stock: 3 },
    ],
  },
  {
    code: "MG-302",
    name: "عینک آفتابی گرد",
    slug: "sunglasses-round",
    description:
      "عینک آفتابی گرد با استایل رترو و عدسی محافظ UV؛ سبک و راحت.",
    specs: {
      فریم: "استات",
      عدسی: "UV400",
      عرض: "۱۳.۵ سانتی‌متر",
      شامل: "کیف و دستمال",
    },
    price: 1250000,
    categorySlug: "sunglasses",
    soldCount: 51,
    variants: [
      { color: "مشکی", colorCode: "BK", stock: 5 },
      { color: "طلایی", colorCode: "GD", stock: 0 },
    ],
  },
  {
    code: "MG-303",
    name: "عینک طبی فریم فلزی",
    slug: "eyeglasses-metal",
    description:
      "فریم فلزی سبک با عدسی ضد انعکاس؛ مناسب استفادهٔ روزانه و محیط کار.",
    specs: {
      فریم: "فلز",
      عدسی: "ضد انعکاس",
      عرض: "۱۳.۵ سانتی‌متر",
    },
    price: 1680000,
    categorySlug: "sunglasses",
    soldCount: 39,
    variants: [
      { color: "نقره‌ای", colorCode: "SL", stock: 4 },
      { color: "طلایی", colorCode: "GD", stock: 2 },
    ],
  },
  {
    code: "MG-304",
    name: "عینک آفتابی کت‌آی",
    slug: "sunglasses-cateye",
    description:
      "عینک آفتابی کت‌آی با فریم ظریف و عدسی UV400؛ ترکیبی از کلاسیک و مدرن.",
    specs: {
      فریم: "استات",
      عدسی: "UV400",
      عرض: "۱۴ سانتی‌متر",
      شامل: "کیف و دستمال",
    },
    price: 1390000,
    compareAtPrice: 1690000,
    categorySlug: "sunglasses",
    soldCount: 118,
    variants: [
      { color: "مشکی", colorCode: "BK", stock: 9 },
      { color: "لاک‌پشتی", colorCode: "TR", stock: 5 },
    ],
  },
  {
    code: "MA-401",
    name: "کیف دوشی کوچک",
    slug: "bag-shoulder-mini",
    description:
      "کیف دوشی کوچک با چرم مصنوعی و بند قابل تنظیم؛ مناسب استفادهٔ روزمره.",
    specs: {
      جنس: "چرم مصنوعی",
      ابعاد: "۲۰ × ۱۴ × ۶ سانتی‌متر",
      بند: "قابل تنظیم",
    },
    price: 1190000,
    categorySlug: "accessories",
    soldCount: 87,
    variants: [
      { color: "مشکی", colorCode: "BK", stock: 7 },
      { color: "کرم", colorCode: "CR", stock: 3 },
    ],
  },
  {
    code: "MA-402",
    name: "شال نخی مینیمال",
    slug: "scarf-cotton",
    description:
      "شال نخی سبک با بافت ساده و رنگ‌های آرام؛ مناسب چهار فصل.",
    specs: {
      جنس: "نخ پنبه",
      ابعاد: "۱۸۰ × ۷۰ سانتی‌متر",
      فصل: "چهارفصل",
    },
    price: 420000,
    categorySlug: "accessories",
    soldCount: 194,
    variants: [
      { color: "کرم", colorCode: "CR", stock: 22 },
      { color: "زرشکی", colorCode: "BG", stock: 14 },
      { color: "سبز مریم‌گلی", colorCode: "SG", stock: 9 },
    ],
  },
  {
    code: "MA-403",
    name: "ساعت مچی بند فلزی",
    slug: "watch-metal",
    description:
      "ساعت مچی با بند استیل و صفحهٔ مینا؛ طراحی مینیمال برای استفادهٔ روزانه.",
    specs: {
      بند: "استیل ضدزنگ",
      صفحه: "مینا",
      قطر: "۳۴ میلی‌متر",
      "ضدآب": "۳ اتمسفر",
    },
    price: 1890000,
    compareAtPrice: 2290000,
    categorySlug: "accessories",
    isFeatured: true,
    soldCount: 42,
    variants: [
      { color: "نقره‌ای", colorCode: "SL", stock: 4 },
      { color: "طلایی", colorCode: "GD", stock: 2 },
    ],
  },
  {
    code: "MA-404",
    name: "گیره مو فلزی",
    slug: "hair-clip-metal",
    description:
      "گیره مو فلزی با طراحی ساده و مقاوم؛ مناسب جمع‌کردن سریع مو.",
    specs: {
      جنس: "استیل ضدزنگ",
      طول: "۷ سانتی‌متر",
      وزن: "۱۲ گرم",
    },
    price: 180000,
    categorySlug: "accessories",
    soldCount: 356,
    variants: [
      { color: "طلایی", colorCode: "GD", stock: 40 },
      { color: "نقره‌ای", colorCode: "SL", stock: 28 },
    ],
  },
  {
    code: "MN-501",
    name: "انگشتر پاپیون طلایی",
    slug: "ring-bow-gold",
    description:
      "انگشتر ظریف با طرح پاپیون و روکش طلایی؛ انتخابی شاد برای استایل روزمره. فرم سبک آن به‌راحتی با بقیهٔ اکسسوری‌ها ست می‌شود.",
    specs: {
      جنس: "استیل ضدزنگ",
      "روکش": "طلایی",
      "طرح": "پاپیون",
    },
    price: 240000,
    categorySlug: "rings",
    isFeatured: true,
    soldCount: 0,
    variants: [{ color: "طلایی", colorCode: "GD", stock: 14 }],
  },
  {
    code: "MN-502",
    name: "انگشتر قلب طلایی",
    slug: "ring-heart-gold",
    description:
      "انگشتر با طرح قلب و روکش طلایی؛ ظریف و مناسب استفادهٔ روزمره. فرم سادهٔ آن به‌تنهایی یا کنار انگشترهای دیگر خوب دیده می‌شود.",
    specs: {
      جنس: "استیل ضدزنگ",
      "روکش": "طلایی",
      "طرح": "قلب",
    },
    price: 220000,
    categorySlug: "rings",
    isFeatured: false,
    soldCount: 0,
    variants: [{ color: "طلایی", colorCode: "GD", stock: 16 }],
  },
  {
    code: "MN-503",
    name: "انگشتر پیچ طلایی",
    slug: "ring-wrap-gold",
    description:
      "انگشتر باز با فرم پیچ‌دار و روکش طلایی؛ ظاهر مینیمال و چشم‌گیر. طراحی قابل تنظیم آن برای استفادهٔ روزمره راحت است.",
    specs: {
      جنس: "استیل ضدزنگ",
      "روکش": "طلایی",
      سایز: "قابل تنظیم",
    },
    price: 260000,
    categorySlug: "rings",
    isFeatured: false,
    soldCount: 0,
    variants: [{ color: "طلایی", colorCode: "GD", stock: 12 }],
  },
  {
    code: "MN-504",
    name: "گوشواره پاپیون قرمز",
    slug: "earrings-bow-red",
    description:
      "گوشوارهٔ طرح پاپیون با رنگ قرمز گرم و جزئیات ظریف. برای استایل‌های روزمره و دخترانه یک انتخاب پرانرژی است.",
    specs: {
      جنس: "آلیاژ فلز",
      رنگ: "قرمز",
      "طرح": "پاپیون",
    },
    price: 190000,
    categorySlug: "earrings",
    isFeatured: false,
    soldCount: 0,
    variants: [{ color: "قرمز", colorCode: "RD", stock: 16 }],
  },
  {
    code: "MN-505",
    name: "گوشواره پاپیون طلایی",
    slug: "earrings-bow-gold",
    description:
      "گوشوارهٔ پاپیونی با روکش طلایی و فرم ظریف. برای تیپ‌های ساده و شیک، جلوه‌ای ملایم و زنانه ایجاد می‌کند.",
    specs: {
      جنس: "استیل ضدزنگ",
      "روکش": "طلایی",
      "طرح": "پاپیون",
    },
    price: 290000,
    categorySlug: "earrings",
    isFeatured: true,
    soldCount: 0,
    variants: [{ color: "طلایی", colorCode: "GD", stock: 10 }],
  },
  {
    code: "MN-506",
    name: "گوشواره حلقه‌ای قلب قرمز",
    slug: "earrings-heart-red",
    description:
      "گوشوارهٔ حلقه‌ای با آویز قلب قرمز و جلوه‌ای دلنشین. برای ست‌شدن با لباس‌های ساده و اضافه‌کردن یک نقطهٔ رنگی مناسب است.",
    specs: {
      جنس: "آلیاژ فلز",
      رنگ: "قرمز و طلایی",
      "طرح": "قلب",
    },
    price: 340000,
    categorySlug: "earrings",
    isFeatured: true,
    soldCount: 0,
    variants: [{ color: "قرمز", colorCode: "RD", stock: 18 }],
  },
  {
    code: "MN-507",
    name: "گردنبند حرف طلایی",
    slug: "necklace-initial-gold",
    description:
      "گردنبند ظریف با آویز حرف و روکش طلایی؛ مناسب استفادهٔ روزمره و لایه‌ای کردن. طراحی سادهٔ آن به‌راحتی با استایل‌های مختلف هماهنگ می‌شود.",
    specs: {
      جنس: "استیل ضدزنگ",
      "روکش": "طلایی",
      "طرح": "حرف",
    },
    price: 460000,
    categorySlug: "necklaces",
    isFeatured: true,
    soldCount: 0,
    variants: [{ color: "طلایی", colorCode: "GD", stock: 15 }],
  },
  {
    code: "MN-508",
    name: "گردنبند آویز لاله",
    slug: "necklace-tulip-pendant",
    description:
      "گردنبند با آویز لاله و روکش طلایی؛ ظریف و چشم‌نواز برای استفادهٔ روزمره. فرم گل‌دار آن حس لطیفی به استایل می‌دهد.",
    specs: {
      جنس: "استیل ضدزنگ",
      "روکش": "طلایی",
      "طرح": "لاله",
    },
    price: 520000,
    categorySlug: "necklaces",
    isFeatured: false,
    soldCount: 0,
    variants: [{ color: "طلایی", colorCode: "GD", stock: 11 }],
  },
  {
    code: "MN-510",
    name: "عینک آفتابی بیضی لاک‌پشتی",
    slug: "sunglasses-oval-tortoise",
    description:
      "عینک آفتابی با فرم بیضی و فریم لاک‌پشتی؛ ظاهری گرم و کلاسیک. برای استفادهٔ روزمره در روزهای آفتابی انتخابی راحت و شیک است.",
    specs: {
      فریم: "استات",
      رنگ: "لاک‌پشتی",
      فرم: "بیضی",
    },
    price: 1290000,
    categorySlug: "sunglasses",
    isFeatured: true,
    soldCount: 0,
    variants: [{ color: "لاک‌پشتی", colorCode: "TR", stock: 9 }],
  },
  {
    code: "MN-511",
    name: "عینک آفتابی بیضی قاب فلزی",
    slug: "sunglasses-oval-metal",
    description:
      "عینک آفتابی بیضی با قاب فلزی و طراحی مینیمال. سبک بودن و فرم سادهٔ آن برای استایل‌های روزمره مناسب است.",
    specs: {
      فریم: "فلز",
      فرم: "بیضی",
      "سبک": "مینیمال",
    },
    price: 1450000,
    categorySlug: "sunglasses",
    isFeatured: false,
    soldCount: 0,
    variants: [{ color: "نقره‌ای", colorCode: "SL", stock: 8 }],
  },
  {
    code: "MN-512",
    name: "ساعت بند چرمی زرشکی",
    slug: "watch-leather-burgundy",
    description:
      "ساعت مچی با بند چرمی زرشکی و صفحهٔ ساده؛ ترکیبی گرم و شیک برای استفادهٔ روزانه. بند چرمی آن حس کلاسیک و راحتی دارد.",
    specs: {
      بند: "چرمی",
      رنگ: "زرشکی",
      "سبک": "کلاسیک",
    },
    price: 1690000,
    categorySlug: "accessories",
    isFeatured: true,
    soldCount: 0,
    variants: [{ color: "زرشکی", colorCode: "BG", stock: 10 }],
  },
  {
    code: "MN-513",
    name: "ساعت مستطیلی بند چرمی",
    slug: "watch-tank-leather",
    description:
      "ساعت مچی با قاب مستطیلی و بند چرمی؛ ظاهری مرتب و مینیمال. برای استایل‌های رسمی و روزمره به‌راحتی ست می‌شود.",
    specs: {
      بند: "چرمی",
      فرم: "مستطیلی",
      "سبک": "مینیمال",
    },
    price: 1890000,
    categorySlug: "accessories",
    isFeatured: false,
    soldCount: 0,
    variants: [{ color: "قهوه‌ای", colorCode: "BR", stock: 8 }],
  },
  {
    code: "MN-514",
    name: "کیف دوشی هوبو قهوه‌ای",
    slug: "bag-hobo-brown",
    description:
      "کیف دوشی هوبو با رنگ قهوه‌ای و فرم نرم؛ مناسب استفادهٔ روزمره. فضای داخلی مناسب و بند راحت آن را برای همراهی روزانه کاربردی می‌کند.",
    specs: {
      جنس: "چرم مصنوعی",
      رنگ: "قهوه‌ای",
      مدل: "هوبو",
    },
    price: 2390000,
    categorySlug: "accessories",
    isFeatured: true,
    soldCount: 0,
    variants: [{ color: "قهوه‌ای", colorCode: "BR", stock: 12 }],
  },
  {
    code: "MN-515",
    name: "ست گیره‌ی مو کلاچ",
    slug: "hair-clip-claw-set",
    description:
      "ست گیرهٔ مو کلاچ در رنگ‌های ملایم و کاربردی برای جمع‌کردن مو. طراحی سادهٔ آن برای استفادهٔ روزمره و استایل‌های راحت مناسب است.",
    specs: {
      نوع: "گیره کلاچ",
      "تعداد": "ست",
      "کاربری": "روزمره",
    },
    price: 260000,
    categorySlug: "accessories",
    isFeatured: false,
    soldCount: 0,
    variants: [{ color: "چند رنگ", colorCode: "MX", stock: 20 }],
  },
  {
    code: "MN-516",
    name: "جاکلیدی چرمی بندی",
    slug: "keychain-leather-strap",
    description:
      "جاکلیدی چرمی با بند کوتاه و جزئیات فلزی؛ جمع‌وجور و کاربردی برای استفادهٔ روزمره. طراحی سادهٔ آن برای هدیه دادن هم مناسب است.",
    specs: {
      جنس: "چرم مصنوعی",
      "نوع": "بندی",
      "کاربری": "جاکلیدی",
    },
    price: 150000,
    categorySlug: "keychains",
    isFeatured: false,
    soldCount: 0,
    variants: [{ color: "قهوه‌ای", colorCode: "BR", stock: 18 }],
  },
  {
    code: "MN-517",
    name: "جاکلیدی چرمی پلاک‌دار",
    slug: "keychain-leather-tag",
    description:
      "جاکلیدی چرمی با پلاک فلزی و فرم مینیمال؛ مناسب کلیدها یا کیف. ساختار سادهٔ آن استفادهٔ روزمره را راحت می‌کند.",
    specs: {
      جنس: "چرم مصنوعی",
      "نوع": "پلاک‌دار",
      "کاربری": "جاکلیدی",
    },
    price: 170000,
    categorySlug: "keychains",
    isFeatured: true,
    soldCount: 0,
    variants: [{ color: "قهوه‌ای", colorCode: "BR", stock: 16 }],
  },
];

const collections: SeedCollection[] = [
  {
    name: "پرفروش‌ها",
    slug: "bestsellers",
    description:
      "محبوب‌ترین قطعات مونو بر اساس انتخاب مشتریان؛ از گردنبند استیل تا اکسسوری روزمره.",
    image: "/images/collections/collection-necklaces.jpg",
    isActive: true,
    productSlugs: [
      "necklace-steel-gold",
      "earrings-steel-hoop",
      "earrings-pearl",
      "hair-clip-metal",
      "necklace-layered-gold",
    ],
  },
  {
    name: "تازه‌ها",
    slug: "new-arrivals",
    description:
      "جدیدترین قطعاتی که به مجموعهٔ مونو اضافه شده‌اند؛ طراحی‌های تازه برای فصل جدید.",
    image: "/images/collections/collection-sunglass.jpg",
    isActive: true,
    productSlugs: [
      "sunglasses-cateye",
      "bag-shoulder-mini",
      "watch-metal",
      "set-necklace-earrings",
      "necklace-steel-layered",
      "ring-bow-gold",
      "ring-wrap-gold",
      "earrings-bow-red",
      "earrings-bow-gold",
      "earrings-heart-red",
      "necklace-initial-gold",
      "necklace-tulip-pendant",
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
    name: "هدیه",
    slug: "gifts",
    description:
      "انتخاب‌هایی آماده برای هدیه‌دادن؛ از ست‌های هماهنگ تا ساعت و گردنبند استیل.",
    image: "/images/collections/collection-other-accessory.jpg",
    isActive: true,
    productSlugs: [
      "set-necklace-earrings",
      "watch-metal",
      "necklace-steel-gold",
      "earrings-pearl",
      "scarf-cotton",
      "ring-bow-gold",
      "ring-wrap-gold",
      "keychain-leather-strap",
      "keychain-leather-tag",
    ],
  },
];

const settings = [
  { key: "shippingCost", value: "60000" },
  { key: "freeShippingThreshold", value: "1500000" },
  { key: "giftFee", value: "30000" },
];

const productLooks: Array<{ productSlug: string; lookProductSlugs: string[] }> = [
  {
    // set-drop-gold was mapped to the existing set-necklace-earrings product.
    productSlug: "set-necklace-earrings",
    lookProductSlugs: [
      "necklace-tulip-pendant",
      "earrings-bow-gold",
      "ring-wrap-gold",
    ],
  },
  {
    productSlug: "bag-hobo-brown",
    lookProductSlugs: [
      "watch-leather-burgundy",
      "earrings-heart-red",
      "necklace-initial-gold",
    ],
  },
  {
    productSlug: "sunglasses-oval-tortoise",
    lookProductSlugs: [
      "earrings-bow-gold",
      "ring-bow-gold",
      "hair-clip-claw-set",
    ],
  },
  {
    productSlug: "watch-tank-leather",
    lookProductSlugs: ["ring-heart-gold", "necklace-initial-gold"],
  },
];

const productImagesDirectory = path.join(
  process.cwd(),
  "public",
  "images",
  "products"
);

type SeedProductImage = {
  url: string;
  alt: string;
  sortOrder: number;
};

function findProductImages(
  product: SeedProduct,
  files: string[]
): SeedProductImage[] {
  const prefix = `${product.slug}-`;
  const matchedFiles = files
    .filter((file) => file.startsWith(prefix) && file.endsWith(".jpg"))
    .map((file) => ({
      file,
      index: Number(file.slice(prefix.length, -".jpg".length)),
    }))
    .filter(({ index }) => Number.isInteger(index) && index > 0)
    .sort((a, b) => a.index - b.index);

  const urls = product.image
    ? [product.image]
    : matchedFiles.map(({ file }) => `/images/products/${file}`);

  return urls
    .filter((url) => existsSync(path.join(process.cwd(), "public", url)))
    .map((url, index) => ({
      url,
      alt: product.name,
      sortOrder: index,
    }));
}

async function upsertCategory(category: SeedCategory) {
  const existing = await prisma.category.findUnique({
    where: { slug: category.slug },
  });

  if (existing) {
    return prisma.category.update({
      where: { id: existing.id },
      data: {
        name: category.name,
        image: category.image,
        sortOrder: category.sortOrder,
      },
    });
  }

  const alias = categorySlugAliases[category.slug];
  const legacy = alias
    ? await prisma.category.findUnique({ where: { slug: alias } })
    : null;

  if (legacy) {
    return prisma.category.update({
      where: { id: legacy.id },
      data: {
        name: category.name,
        slug: category.slug,
        image: category.image,
        sortOrder: category.sortOrder,
      },
    });
  }

  return prisma.category.create({ data: category });
}

// Demo reviews are fabricated data for local UI previews only. They are
// created only when SEED_DEMO_REVIEWS === "true" and must never be enabled
// for production data.
async function seedDemoReviews(productIds: Map<string, string>) {
  if (process.env.SEED_DEMO_REVIEWS !== "true") {
    return;
  }

  const demoPasswordHash = await hash(randomUUID(), 12);
  const demoReviews = [
    {
      mobile: "09120000001",
      name: "سارا محمدی",
      productSlug: "necklace-steel-gold",
      rating: 5,
      comment: "بعد از چند ماه استفاده هنوز رنگش تغییر نکرده و خیلی خوش‌ساخته است.",
    },
    {
      mobile: "09120000002",
      name: "نگار رضایی",
      productSlug: "ring-steel-minimal",
      rating: 4,
      comment: "اندازه‌اش دقیقاً مطابق راهنما بود و برای استفادهٔ روزمره سبک است.",
    },
    {
      mobile: "09120000003",
      name: "مریم کاظمی",
      productSlug: "scarf-cotton",
      rating: 5,
      comment: "جنس پارچه نرم و خنک است و رنگش با عکس محصول تفاوتی ندارد.",
    },
  ];

  for (const review of demoReviews) {
    const productId = productIds.get(review.productSlug);

    if (!productId) {
      continue;
    }

    const user = await prisma.user.upsert({
      where: { mobile: review.mobile },
      update: { name: review.name },
      create: {
        mobile: review.mobile,
        name: review.name,
        passwordHash: demoPasswordHash,
        mobileVerifiedAt: new Date(),
      },
    });

    await prisma.review.upsert({
      where: {
        userId_productId: { userId: user.id, productId },
      },
      update: {
        rating: review.rating,
        comment: review.comment,
        status: "APPROVED",
      },
      create: {
        userId: user.id,
        productId,
        rating: review.rating,
        comment: review.comment,
        status: "APPROVED",
      },
    });
  }
}

async function main() {
  const adminMobile = process.env.ADMIN_MOBILE;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminMobile || !adminPassword) {
    throw new Error("ADMIN_MOBILE and ADMIN_PASSWORD must be set");
  }

  const passwordHash = await hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { mobile: adminMobile },
    update: {
      passwordHash,
      name: "مدیر مونو",
      role: "ADMIN",
      mobileVerifiedAt: new Date(),
    },
    create: {
      mobile: adminMobile,
      passwordHash,
      name: "مدیر مونو",
      role: "ADMIN",
      mobileVerifiedAt: new Date(),
    },
  });

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  const categoryIds = new Map<string, string>();

  for (const category of categories) {
    const row = await upsertCategory(category);

    categoryIds.set(category.slug, row.id);
  }

  const productIds = new Map<string, string>();
  const productImageFiles = readdirSync(productImagesDirectory);

  for (const product of products) {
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

    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
    });
    const legacy =
      !existing && product.legacySlug
        ? await prisma.product.findUnique({
            where: { slug: product.legacySlug },
          })
        : null;
    const current = existing ?? legacy;

    const row = current
      ? await prisma.product.update({
          where: { id: current.id },
          data,
        })
      : await prisma.product.create({ data });

    productIds.set(product.slug, row.id);

    const images = findProductImages(product, productImageFiles);

    await prisma.productImage.deleteMany({ where: { productId: row.id } });

    if (images.length > 0) {
      await prisma.productImage.createMany({
        data: images.map((image) => ({ productId: row.id, ...image })),
      });
    }

    for (const variant of product.variants) {
      const sku = `${product.code}-${variant.colorCode}`;

      await prisma.productVariant.upsert({
        where: { sku },
        update: {
          productId: row.id,
          color: variant.color,
          model: variant.model ?? null,
          stock: variant.stock,
        },
        create: {
          productId: row.id,
          sku,
          color: variant.color,
          model: variant.model ?? null,
          stock: variant.stock,
        },
      });
    }
  }

  for (const collection of collections) {
    const row = await prisma.collection.upsert({
      where: { slug: collection.slug },
      update: {
        name: collection.name,
        description: collection.description,
        image: collection.image,
        isActive: collection.isActive,
      },
      create: {
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        image: collection.image,
        isActive: collection.isActive,
      },
    });

    const connect = collection.productSlugs.map((slug) => {
      const id = productIds.get(slug);

      if (!id) {
        throw new Error(`Unknown product: ${slug}`);
      }

      return { id };
    });

    await prisma.collection.update({
      where: { id: row.id },
      data: { products: { set: connect } },
    });
  }

  for (const look of productLooks) {
    const productId = productIds.get(look.productSlug);
    if (!productId) {
      continue;
    }

    const lookProductIds = look.lookProductSlugs
      .map((slug) => productIds.get(slug))
      .filter((id): id is string => Boolean(id) && id !== productId)
      .slice(0, 4);

    await prisma.productLook.deleteMany({ where: { productId } });

    if (lookProductIds.length > 0) {
      await prisma.productLook.createMany({
        data: lookProductIds.map((lookProductId, index) => ({
          productId,
          lookProductId,
          position: index,
        })),
        skipDuplicates: true,
      });
    }
  }

  await seedDemoReviews(productIds);

  console.log("Seed completed successfully.");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
