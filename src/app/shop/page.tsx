import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft, Search } from "lucide-react";
import { Container } from "@/components/container";
import { EmptyState } from "@/components/empty-state";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product-card";
import {
  ActiveFilters,
  DesktopFilters,
  MobileFilters,
  countActiveFilters,
} from "@/components/shop/filters";
import { Pagination } from "@/components/shop/pagination";
import { ShopResultsSkeleton } from "@/components/shop/product-grid";
import { SortSelect } from "@/components/shop/sort-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildShopHref,
  formatNumber,
  hasActiveFilters,
  SHOP_PAGE_SIZE,
  type ShopQuery,
} from "@/lib/shop-params";
import { cn } from "@/lib/utils";
import {
  getActiveCollections,
  getAvailableColors,
  getCategoriesWithCounts,
  getPriceRange,
  listProducts,
  parseShopQuery,
  type HomeCollection,
  type ShopCategory,
} from "@/server/products";

export const metadata: Metadata = {
  title: "فروشگاه | مونو اکسسوری",
  description:
    "خرید گردنبند، گوشواره، انگشتر، عینک آفتابی و اکسسوری زنانه از مونو اکسسوری؛ فیلتر بر اساس دسته، رنگ، قیمت و موجودی.",
  alternates: {
    canonical: "/shop",
  },
};

const PATHNAME = "/shop";

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-8 py-10 sm:py-14">
        <header className="flex flex-col gap-4 sm:gap-5">
          <p className="text-[11px] font-medium tracking-[0.38em] text-primary/80">
            MONO SHOP
          </p>
          <div className="flex flex-col gap-3">
            <h1 className="max-w-3xl font-heading text-4xl font-extrabold leading-[1.15] tracking-[-0.02em] text-dark sm:text-5xl lg:text-6xl">
              قطعه‌هایی برای همراهیِ هر روز
            </h1>
            <p className="max-w-xl text-sm leading-7 text-muted-foreground sm:text-[15px]">
              زیورآلات و اکسسوری‌های منتخب مونو؛ آرام، دقیق و ساخته‌شده برای
              ماندن کنار استایل شما.
            </p>
          </div>
        </header>

        <Suspense fallback={<ShopResultsSkeleton />}>
          <ShopResults searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}

async function ShopResults({
  searchParams,
}: Pick<PageProps<"/shop">, "searchParams">) {
  await connection();

  const raw = await searchParams;
  const query = parseShopQuery(raw);

  const [result, categories, colors, priceRange, collections] = await Promise.all([
    listProducts({ ...query, pageSize: SHOP_PAGE_SIZE }),
    getCategoriesWithCounts(),
    getAvailableColors(),
    getPriceRange(),
    getActiveCollections(3),
  ]);

  const activeFilterCount = countActiveFilters(query);
  const showEditorial = !hasActiveFilters(query) && result.items.length > 8;

  return (
    <div className="flex flex-col gap-8">
      <CategoryTiles pathname={PATHNAME} query={query} categories={categories} />

      <SearchForm query={query} />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="hidden lg:block lg:w-64 lg:shrink-0">
          <DesktopFilters
            pathname={PATHNAME}
            query={query}
            colors={colors}
            priceRange={priceRange}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="sticky top-[4.5rem] z-30 -mx-4 border-b border-primary/12 bg-background/92 px-4 py-3 backdrop-blur-md sm:mx-0 sm:px-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <p
                  aria-live="polite"
                  className="font-heading text-lg font-bold tracking-[-0.01em] text-dark sm:text-xl"
                >
                  {result.total > 0
                    ? `${formatNumber(result.total)} محصول`
                    : "محصولی پیدا نشد"}
                </p>
                {query.q ? (
                  <p className="text-xs text-muted-foreground">
                    نتیجه برای «{query.q}»
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <MobileFilters
                  pathname={PATHNAME}
                  query={query}
                  colors={colors}
                  priceRange={priceRange}
                  activeCount={activeFilterCount}
                />
                <SortSelect pathname={PATHNAME} query={query} />
              </div>
            </div>
          </div>

          <ActiveFilters
            pathname={PATHNAME}
            query={query}
            categories={categories}
          />

          {result.items.length > 0 ? (
            <Reveal delay={0.04}>
              <ShopEditorialGrid
                products={result.items}
                collections={collections}
                showEditorial={showEditorial}
              />
            </Reveal>
          ) : (
            <EmptyState
              className="border-primary/12 bg-transparent py-16"
              title="چیزی با این انتخاب پیدا نشد"
              description="ترکیب فیلترها نتیجه‌ای ندارد. می‌توانید فیلترها را پاک کنید یا دستهٔ دیگری را امتحان کنید."
              action={
                hasActiveFilters(query) ? (
                  <Button asChild variant="outline">
                    <Link
                      href={buildShopHref(PATHNAME, query, {
                        q: null,
                        category: null,
                        collection: null,
                        color: null,
                        minPrice: null,
                        maxPrice: null,
                        inStock: false,
                      })}
                    >
                      پاک کردن فیلترها
                    </Link>
                  </Button>
                ) : undefined
              }
              showShopLink
            />
          )}

          <Pagination
            pathname={PATHNAME}
            query={query}
            totalPages={result.totalPages}
          />
        </div>
      </div>
    </div>
  );
}

function CategoryTiles({
  pathname,
  query,
  categories,
}: {
  pathname: string;
  query: ShopQuery;
  categories: ShopCategory[];
}) {
  return (
    <nav aria-label="دسته‌بندی‌ها" className="-mx-4 sm:mx-0">
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:gap-6 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <CategoryTile
          href={buildShopHref(pathname, query, { category: null })}
          label="همه"
          active={!query.category}
        />
        {categories.map((category) => (
          <CategoryTile
            key={category.slug}
            href={buildShopHref(pathname, query, { category: category.slug })}
            label={category.name}
            image={category.image}
            active={query.category === category.slug}
          />
        ))}
      </div>
    </nav>
  );
}

function CategoryTile({
  href,
  label,
  image,
  active,
}: {
  href: string;
  label: string;
  image?: string | null;
  active: boolean;
}) {
  const initial = label.trim().slice(0, 1);

  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className="group flex w-[4.75rem] shrink-0 snap-start flex-col items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:w-[6.25rem]"
    >
      <div
        className={cn(
          "arch-frame relative aspect-[3/4] w-full bg-secondary/50 transition-[box-shadow,border-color] duration-300 motion-reduce:transition-none",
          active
            ? "border-primary/35 ring-1 ring-primary ring-offset-4 ring-offset-background"
            : "group-hover:border-primary/28",
        )}
      >
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 640px) 100px, 76px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(180deg,rgb(246_233_225)_0%,rgb(255_249_242)_100%)]"
          >
            <span className="font-heading text-2xl font-bold text-primary/35 sm:text-3xl">
              {initial}
            </span>
          </div>
        )}
      </div>
      <span
        className={cn(
          "max-w-full truncate text-[11px] tracking-[0.01em] transition-colors sm:text-xs",
          active ? "font-semibold text-primary" : "text-muted-foreground group-hover:text-foreground",
        )}
      >
        {label}
      </span>
    </Link>
  );
}

function ShopEditorialGrid({
  products,
  collections,
  showEditorial,
}: {
  products: Awaited<ReturnType<typeof listProducts>>["items"];
  collections: HomeCollection[];
  showEditorial: boolean;
}) {
  const items: Array<
    | { type: "product"; product: (typeof products)[number]; index: number }
    | { type: "editorial"; collection: HomeCollection; key: string }
  > = [];

  let editorialIndex = 0;

  for (let index = 0; index < products.length; index += 1) {
    items.push({ type: "product", product: products[index], index });

    const isEighth = (index + 1) % 8 === 0;
    const hasMore = index < products.length - 1;
    const collection = collections[editorialIndex % collections.length];

    if (showEditorial && isEighth && hasMore && collection) {
      items.push({
        type: "editorial",
        collection,
        key: `${collection.slug}-${index}`,
      });
      editorialIndex += 1;
    }
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
      {items.map((item) =>
        item.type === "product" ? (
          <ProductCard
            key={item.product.slug}
            product={item.product}
            index={item.index}
          />
        ) : (
          <EditorialCollectionBlock
            key={item.key}
            collection={item.collection}
          />
        ),
      )}
    </div>
  );
}

function EditorialCollectionBlock({
  collection,
}: {
  collection: HomeCollection;
}) {
  return (
    <div className="hidden lg:col-span-3 lg:block xl:col-span-4">
      <div className="grid grid-cols-[minmax(0,220px)_minmax(0,1fr)] items-center gap-8 border-y border-primary/12 py-8 xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
        <Link
          href={`/collections/${collection.slug}`}
          className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          aria-label={`مشاهده مجموعه ${collection.name}`}
        >
          <div className="arch-frame relative aspect-[4/5] bg-secondary/50">
            {collection.image ? (
              <Image
                src={collection.image}
                alt={collection.name}
                fill
                sizes="(min-width: 1280px) 280px, 220px"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,rgb(246_233_225)_0%,rgb(255_249_242)_100%)]"
              />
            )}
          </div>
        </Link>

        <div className="flex max-w-xl flex-col items-start gap-4 py-2">
          <p className="text-[11px] font-medium tracking-[0.32em] text-primary/75">
            MONO COLLECTION
          </p>
          <h3 className="font-heading text-3xl font-extrabold leading-[1.2] tracking-[-0.02em] text-dark xl:text-4xl">
            {collection.name}
          </h3>
          <p className="max-w-md text-sm leading-7 text-muted-foreground">
            {collection.description || "گزیده‌ای از قطعه‌هایی که کنار هم یک روایت می‌سازند."}
          </p>
          <Link
            href={`/collections/${collection.slug}`}
            className="mt-2 inline-flex items-center gap-2 border-b border-primary/30 pb-1 text-sm font-medium text-primary transition-colors hover:border-primary hover:text-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            مشاهده مجموعه
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function SearchForm({ query }: { query: ShopQuery }) {
  return (
    <form
      action={PATHNAME}
      method="get"
      role="search"
      className="relative"
    >
      <Search
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />

      {query.category ? (
        <input type="hidden" name="category" value={query.category} />
      ) : null}
      {query.collection ? (
        <input type="hidden" name="collection" value={query.collection} />
      ) : null}
      {query.color ? (
        <input type="hidden" name="color" value={query.color} />
      ) : null}
      {query.minPrice !== null ? (
        <input type="hidden" name="minPrice" value={query.minPrice} />
      ) : null}
      {query.maxPrice !== null ? (
        <input type="hidden" name="maxPrice" value={query.maxPrice} />
      ) : null}
      {query.inStock ? <input type="hidden" name="inStock" value="1" /> : null}
      {query.sort !== "newest" ? (
        <input type="hidden" name="sort" value={query.sort} />
      ) : null}

      <Input
        key={query.q ?? "all"}
        type="search"
        name="q"
        defaultValue={query.q ?? ""}
        placeholder="جستجو در محصولات..."
        aria-label="جستجو در محصولات"
        className="h-12 pe-24 ps-9"
      />
      <Button
        type="submit"
        size="sm"
        className="absolute end-1.5 top-1/2 -translate-y-1/2"
      >
        جستجو
      </Button>
    </form>
  );
}
