import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, BadgeCheck, RotateCcw, Truck } from "lucide-react";
import { Container } from "@/components/container";
import { Hero } from "@/components/home/hero";
import { Reveal } from "@/components/motion/reveal";
import { AddAllToCartButton } from "@/components/product/add-all-to-cart-button";
import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { CategoryTiles } from "@/components/shop/category-tiles";
import { ProductCardSkeleton } from "@/components/skeletons";
import { formatNumber } from "@/lib/format";
import type { ShopQuery } from "@/lib/shop-params";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { getProductLooks, type ProductLookItem } from "@/server/product-looks";
import {
  getActiveCollections,
  getBestSellers,
  getCategoriesWithCounts,
  getDiscountedProducts,
  getNewProducts,
  getRecommendedProducts,
  type HomeCollection,
  type ShopCategory,
} from "@/server/products";

export const metadata: Metadata = {
  title: "مونو اکسسوری | جواهرات استیل، عینک و اکسسوری زنانه",
  description:
    "خرید آنلاین گردنبند، گوشواره، انگشتر، عینک و اکسسوری زنانه از مونو. طراحی مینیمال، قیمت شفاف و ارسال سریع.",
  alternates: {
    canonical: "/",
  },
};

const brandValues = [
  {
    icon: BadgeCheck,
    title: "ضمانت اصالت",
    description: "قطعات منتخب و قابل اعتماد",
  },
  {
    icon: Truck,
    title: "ارسال سریع",
    description: siteConfig.deliveryTimeText,
  },
  {
    icon: RotateCcw,
    title: "ضمانت بازگشت",
    description: `${formatNumber(siteConfig.returnWindowDays)} روز مهلت تعویض`,
  },
] as const;

type HomePageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

type ShopTheLook = {
  product: ProductCardProduct;
  looks: ProductLookItem[];
};

type Numerals = {
  categories: string;
  newArrivals: string;
  look: string;
  collections: string;
  bestSellers: string;
  recommended: string;
  weeklyOffers: string;
};

const emptyShopQuery: ShopQuery = {
  q: null,
  category: null,
  collection: null,
  color: null,
  minPrice: null,
  maxPrice: null,
  inStock: false,
  sort: "newest",
  page: 1,
};

function toPersianNumeral(value: number): string {
  return formatNumber(value).padStart(2, "۰");
}

function uniqueProducts(
  products: ProductCardProduct[],
  excludeIds: Set<string>,
  limit: number,
): ProductCardProduct[] {
  const result: ProductCardProduct[] = [];
  for (const product of products) {
    if (excludeIds.has(product.id)) continue;
    result.push(product);
    if (result.length >= limit) break;
  }
  return result;
}

function markShown(products: ProductCardProduct[], shownIds: Set<string>): void {
  for (const product of products) {
    shownIds.add(product.id);
  }
}

async function pickShopTheLook(
  candidates: ProductCardProduct[],
  shownIds: Set<string>,
  featuredIds: Set<string>,
): Promise<ShopTheLook | null> {
  const seen = new Set<string>();
  const ordered = [...candidates].sort((a, b) => {
    const aFeatured = featuredIds.has(a.id);
    const bFeatured = featuredIds.has(b.id);
    if (aFeatured !== bFeatured) return aFeatured ? -1 : 1;
    return 0;
  });

  let attempts = 0;
  for (const product of ordered) {
    if (seen.has(product.id) || shownIds.has(product.id)) continue;
    seen.add(product.id);
    attempts += 1;
    if (attempts > 8) break;

    const looks = await getProductLooks(product.id);
    const visible = looks.filter((item) => item.inStock);
    if (visible.length >= 2) {
      return { product, looks: visible.slice(0, 4) };
    }
  }

  return null;
}

export default async function HomePage(props: HomePageProps) {
  await props.searchParams;

  return (
    <main>
      <Hero />
      <MarqueeStrip />
      <Suspense fallback={<HomeContentSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}

async function HomeContent() {
  const [newProducts, bestSellers, recommended, discounted, collections, categories] =
    await Promise.all([
      getNewProducts(8),
      getBestSellers(8),
      getRecommendedProducts(8),
      getDiscountedProducts(8),
      getActiveCollections(3),
      getCategoriesWithCounts(),
    ]);

  const shownIds = new Set<string>();
  const featuredIds = new Set(recommended.map((product) => product.id));

  const fresh = uniqueProducts(newProducts, shownIds, 4);
  markShown(fresh, shownIds);

  const lookCandidates = [...newProducts, ...recommended, ...bestSellers, ...discounted];
  const shopTheLook = await pickShopTheLook(lookCandidates, shownIds, featuredIds);
  if (shopTheLook) {
    shownIds.add(shopTheLook.product.id);
    markShown(shopTheLook.looks, shownIds);
  }

  const best = uniqueProducts(bestSellers, shownIds, 4);
  markShown(best, shownIds);

  const picks = uniqueProducts(recommended, shownIds, 4);
  markShown(picks, shownIds);

  const deals = uniqueProducts(discounted, shownIds, 4);
  markShown(deals, shownIds);

  const numerals: Numerals = {
    categories: "",
    newArrivals: "",
    look: "",
    collections: "",
    bestSellers: "",
    recommended: "",
    weeklyOffers: "",
  };

  let n = 0;
  if (categories.length > 0) numerals.categories = toPersianNumeral((n += 1));
  if (fresh.length >= 4) numerals.newArrivals = toPersianNumeral((n += 1));
  if (shopTheLook) numerals.look = toPersianNumeral((n += 1));
  if (collections.length > 0) numerals.collections = toPersianNumeral((n += 1));
  if (best.length >= 4) numerals.bestSellers = toPersianNumeral((n += 1));
  if (picks.length >= 4) numerals.recommended = toPersianNumeral((n += 1));
  if (deals.length >= 4) numerals.weeklyOffers = toPersianNumeral((n += 1));

  return (
    <>
      {categories.length > 0 ? (
        <CategorySection categories={categories} numeral={numerals.categories} />
      ) : null}

      {fresh.length >= 4 ? (
        <ProductSection
          numeral={numerals.newArrivals}
          title="تازه‌ها"
          subtitle="جدیدترین قطعاتی که همین حالا به مونو اضافه شده‌اند."
          href="/shop?sort=newest"
          products={fresh}
          tone="base"
        />
      ) : null}

      {shopTheLook ? <ShopTheLookSection look={shopTheLook} numeral={numerals.look} /> : null}

      <BrandStatementBand />

      {collections.length > 0 ? (
        <CollectionsBlocks collections={collections} numeral={numerals.collections} />
      ) : null}

      {best.length >= 4 ? (
        <ProductSection
          numeral={numerals.bestSellers}
          title="پرفروش‌ها"
          subtitle="قطعاتی که بیشتر از همه انتخاب شده‌اند."
          href="/shop?sort=bestselling"
          products={best}
          tone="blush"
        />
      ) : null}

      {picks.length >= 4 ? (
        <ProductSection
          numeral={numerals.recommended}
          title="پیشنهاد مونو"
          subtitle="انتخاب‌های محبوب برای یک شروع مطمئن."
          href="/shop"
          products={picks}
          tone="base"
        />
      ) : null}

      {deals.length >= 4 ? (
        <WeeklyOffersSection products={deals} numeral={numerals.weeklyOffers} />
      ) : null}

      <BrandValues />
    </>
  );
}

function MarqueeStrip() {
  const phrase = "MONO  ·  درخششِ ساده  ·  برای هر روز  ·  ظریف و ماندگار  ·  ";
  const content = phrase.repeat(6);

  return (
    <div className="home-marquee border-b border-primary/10 bg-background" aria-hidden="true">
      <div className="home-marquee-track py-3 text-[11px] font-medium tracking-[0.18em] text-primary/55 sm:text-xs">
        <span className="whitespace-nowrap px-4">{content}</span>
        <span className="whitespace-nowrap px-4">{content}</span>
      </div>
    </div>
  );
}

function CategorySection({
  categories,
  numeral,
}: {
  categories: ShopCategory[];
  numeral: string;
}) {
  return (
    <section className="border-b border-primary/10 bg-(--blush) py-14 sm:py-18">
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading
            numeral={numeral}
            title="خرید بر اساس دسته"
            subtitle="از دسته‌بندی دلخواهتان شروع کنید."
          />
        </Reveal>
        <Reveal delay={0.04}>
          <CategoryTiles
            pathname="/shop"
            query={emptyShopQuery}
            categories={categories}
            showAll={false}
          />
        </Reveal>
      </Container>
    </section>
  );
}

function ShopTheLookSection({
  look,
  numeral,
}: {
  look: ShopTheLook;
  numeral: string;
}) {
  const addable = look.looks.flatMap((item) =>
    item.addableVariantId ? [{ variantId: item.addableVariantId, name: item.name }] : [],
  );
  const mainImage = look.product.image;

  return (
    <section className="border-b border-primary/10 bg-(--blush) py-16 sm:py-24">
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading
            numeral={numeral}
            title="ست امروز"
            subtitle="چند قطعه که کنار هم یک استایل کامل می‌سازند."
          />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
          <Reveal>
            <Link
              href={`/product/${look.product.slug}`}
              className="group block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              <div className="arch-frame relative aspect-[4/5] overflow-hidden bg-secondary/40">
                {mainImage ? (
                  <Image
                    src={mainImage.url}
                    alt={mainImage.alt || look.product.name}
                    fill
                    sizes="(min-width: 1024px) 44vw, 92vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(180deg,rgb(246_233_225)_0%,rgb(255_249_242)_100%)]">
                    <span className="font-heading text-4xl font-bold tracking-[0.28em] text-primary/15">
                      MONO
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs tracking-[0.14em] text-primary/60">قطعهٔ اصلی</p>
                  <h3 className="mt-2 font-heading text-2xl font-bold text-dark">
                    {look.product.name}
                  </h3>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary">
                  مشاهده
                  <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
                </span>
              </div>
            </Link>
          </Reveal>

          <Reveal delay={0.06} className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-x-4 gap-y-8">
              {look.looks.map((item, index) => (
                <ProductCard key={item.slug} product={item} index={index} />
              ))}
            </div>
            <div className="border-t border-primary/10 pt-5">
              <AddAllToCartButton
                items={addable}
                skippedCount={look.looks.length - addable.length}
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function BrandStatementBand() {
  return (
    <section className="relative overflow-hidden border-b border-primary/10 bg-[linear-gradient(135deg,rgb(45_0_0)_0%,rgb(84_0_22)_52%,rgb(128_0_32)_100%)] py-20 text-[#FFF9F2] sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-8 mx-auto h-52 w-40 rounded-t-full border border-[#FFF9F2]/18 sm:top-10 sm:h-72 sm:w-56"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-10 bottom-10 h-28 w-28 rounded-full border border-[#FFF9F2]/10"
      />
      <Container className="relative">
        <Reveal>
          <p className="text-xs font-medium tracking-[0.22em] text-[#FFF9F2]/60">MONO</p>
          <h2 className="mt-6 max-w-4xl font-heading text-4xl leading-[1.2] font-extrabold text-[#FFF9F2] sm:text-6xl lg:text-7xl">
            <span className="block">زیبایی،</span>
            <span className="block text-[#F6E9E1]">در جزئیاتِ کوچک.</span>
            <span className="block">هر روز، با تو.</span>
          </h2>
          <Link
            href="/about"
            className="mt-10 inline-flex items-center gap-2 rounded-md text-sm font-medium text-[#FFF9F2]/85 transition-colors hover:text-[#FFF9F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF9F2]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#2D0000]"
          >
            داستان MONO
            <ArrowLeft className="size-4" />
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}

function CollectionsBlocks({
  collections,
  numeral,
}: {
  collections: HomeCollection[];
  numeral: string;
}) {
  return (
    <section className="border-b border-primary/10 py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <Reveal>
          <SectionHeading
            numeral={numeral}
            title="کالکشن‌های منتخب"
            subtitle="سه روایت از استایل مونو؛ هر کدام با حال‌وهوای خودش."
            href="/shop"
            linkLabel="دیدن فروشگاه"
          />
        </Reveal>

        <div className="flex flex-col gap-10 sm:gap-12">
          {collections.map((collection, index) => (
            <Reveal key={collection.slug} delay={index * 0.04}>
              <CollectionBlock collection={collection} reverse={index % 2 === 1} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

function CollectionBlock({
  collection,
  reverse,
}: {
  collection: HomeCollection;
  reverse: boolean;
}) {
  const href = `/shop?collection=${encodeURIComponent(collection.slug)}`;

  return (
    <div
      className={cn(
        "grid items-center gap-6 lg:grid-cols-12 lg:gap-10",
        reverse && "lg:[direction:ltr]",
      )}
    >
      <Link
        href={href}
        className={cn(
          "group block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background lg:col-span-7",
          reverse && "lg:[direction:rtl]",
        )}
      >
        <div className="relative overflow-hidden rounded-sm bg-secondary">
          <div className="relative aspect-[16/10] sm:aspect-[16/9]">
            <Image
              src={collection.image}
              alt={collection.name}
              fill
              sizes="(min-width: 1024px) 58vw, 92vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(180deg,transparent_42%,rgb(45_0_0/0.10)_100%)]"
            />
          </div>
        </div>
      </Link>

      <div className={cn("lg:col-span-5", reverse && "lg:[direction:rtl]")}>
        <p className="text-xs font-medium tracking-[0.18em] text-primary/70">کالکشن</p>
        <h3 className="mt-3 font-heading text-3xl font-extrabold text-dark sm:text-4xl">
          {collection.name}
        </h3>
        <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
          {collection.description}
        </p>
        <Link
          href={href}
          className="mt-6 inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary transition-colors hover:text-primary/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          دیدن کالکشن
          <ArrowLeft className="size-4" />
        </Link>
      </div>
    </div>
  );
}

function ProductSection({
  numeral,
  title,
  subtitle,
  href,
  products,
  tone,
}: {
  numeral: string;
  title: string;
  subtitle: string;
  href: string;
  products: ProductCardProduct[];
  tone: "base" | "blush";
}) {
  return (
    <section
      className={cn(
        "border-b border-primary/10 py-16 sm:py-24",
        tone === "blush" ? "bg-(--blush)" : "bg-background",
      )}
    >
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading numeral={numeral} title={title} subtitle={subtitle} href={href} />
        </Reveal>

        <Reveal delay={0.05}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard key={product.slug} product={product} index={index} />
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

function WeeklyOffersSection({
  products,
  numeral,
}: {
  products: ProductCardProduct[];
  numeral: string;
}) {
  return (
    <section className="border-b border-primary/10 bg-secondary/35 py-16 sm:py-24">
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading
            numeral={numeral}
            title="تخفیف‌های هفته"
            subtitle="قطعاتی با قیمت ویژه؛ همین حالا ببینید."
            href="/shop?onSale=true"
          />
        </Reveal>

        <Reveal delay={0.05}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard key={product.slug} product={product} index={index} />
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

function BrandValues() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <ul className="grid gap-6 rounded-3xl bg-card px-6 py-8 sm:grid-cols-3 sm:gap-8 sm:px-10">
          {brandValues.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-center gap-4">
              <span
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
                aria-hidden="true"
              >
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-heading text-base font-bold text-dark">{title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function HomeContentSkeleton() {
  return (
    <>
      <section className="border-b border-primary/10 bg-(--blush) py-14 sm:py-18" aria-hidden="true">
        <Container className="flex flex-col gap-8">
          <div className="h-10 w-56 animate-pulse bg-muted motion-reduce:animate-none" />
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex w-19 shrink-0 flex-col items-center gap-2.5 sm:w-25">
                <div className="arch-frame aspect-3/4 w-full animate-pulse bg-muted motion-reduce:animate-none" />
                <div className="h-3 w-10 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="border-b border-primary/10 py-16 sm:py-24" aria-hidden="true">
        <Container className="flex flex-col gap-8">
          <div className="h-10 w-40 animate-pulse bg-muted motion-reduce:animate-none" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
