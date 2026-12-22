import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ArrowLeft, BadgeCheck, RotateCcw, Truck } from "lucide-react";
import { Container } from "@/components/container";
import { EmptyState } from "@/components/empty-state";
import { Hero } from "@/components/home/hero";
import { PromoCodeButton } from "@/components/layout/promo-code-button";
import { connection } from "next/server";
import { getPromoBannerDisplayStatus } from "@/server/pricing";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { ProductCardSkeleton } from "@/components/skeletons";
import {
  getActiveCollections,
  getBestSellers,
  getDiscountedProducts,
  getNewProducts,
  getRecommendedProducts,
  type HomeCollection,
} from "@/server/products";
import { formatNumber } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "مونو اکسسوری | جواهرات استیل، عینک و اکسسوری زنانه",
  description:
    "خرید آنلاین گردنبند، گوشواره، انگشتر و عینک آفتابی از مونو اکسسوری؛ طراحی مینیمال، کیفیت ماندگار و ارسال سریع به سراسر ایران.",
  alternates: {
    canonical: "/",
  },
};

const productGridClassName =
  "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-4";

const brandValues = [
  {
    icon: Truck,
    title: "ارسال سریع",
    description: "بسته‌بندی محافظت‌شده و ارسال به سراسر ایران",
  },
  {
    icon: RotateCcw,
    title: "بازگشت آسان",
    description: `تا ${formatNumber(siteConfig.returnWindowDays)} روز پس از دریافت`,
  },
  {
    icon: BadgeCheck,
    title: "کیفیت تضمین‌شده",
    description: "بررسی هر قطعه پیش از ارسال",
  },
];

function Section({
  title,
  subtitle,
  href,
  muted = false,
  children,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  muted?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={cn("py-16 sm:py-24", muted && "bg-secondary/40")}>
      <Container className="flex flex-col gap-10">
        <Reveal>
          <SectionHeading title={title} subtitle={subtitle} href={href} />
        </Reveal>
        {children}
      </Container>
    </section>
  );
}

function ProductGrid({ products }: { products: ProductCardProduct[] }) {
  return (
    <div className={productGridClassName}>
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}

function GridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={productGridClassName} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

function CollectionsSkeleton() {
  return (
    <div className="flex flex-col gap-14 sm:gap-20" aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => {
        const reversed = index % 2 === 1;

        return (
          <div
            key={index}
            className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
          >
            <div
              className={cn(
                "aspect-4/5 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none sm:aspect-3/2 lg:aspect-4/3",
                reversed && "lg:order-2"
              )}
            />
            <div className={cn("flex flex-col gap-4", reversed && "lg:order-1")}>
              <div className="h-9 w-2/3 animate-pulse rounded bg-muted motion-reduce:animate-none" />
              <div className="h-4 w-full max-w-md animate-pulse rounded bg-muted motion-reduce:animate-none" />
              <div className="h-4 w-28 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function OffersSkeleton() {
  return (
    <section className="py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <div
          className="h-32 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none"
          aria-hidden="true"
        />
        <GridSkeleton />
      </Container>
    </section>
  );
}

function CollectionStory({
  collection,
  index,
}: {
  collection: HomeCollection;
  index: number;
}) {
  const reversed = index % 2 === 1;

  return (
    <Reveal delay={index * 0.04}>
      <Link
        href={`/collections/${collection.slug}`}
        className="group grid items-center gap-8 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:grid-cols-2 lg:gap-16"
      >
        <div
          className={cn(
            "relative aspect-4/5 overflow-hidden rounded-3xl bg-secondary/60 sm:aspect-3/2 lg:aspect-4/3",
            reversed && "lg:order-2"
          )}
        >
          <Image
            src={collection.image}
            alt=""
            fill
            sizes="(min-width: 1152px) 512px, (min-width: 1024px) calc(50vw - 64px), (min-width: 640px) calc(100vw - 64px), calc(100vw - 32px)"
            className="object-cover"
          />
        </div>

        <div className={cn("flex flex-col gap-5", reversed && "lg:order-1")}>
          <p className="text-[11px] font-medium tracking-[0.35em] text-primary">
            MONO COLLECTION
          </p>
          <h3 className="font-heading text-3xl font-extrabold leading-[1.25] text-dark sm:text-4xl lg:text-5xl">
            {collection.name}
          </h3>
          <p className="max-w-md text-sm leading-8 text-muted-foreground sm:text-base">
            {collection.description}
          </p>
          <span className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-primary">
            مشاهده مجموعه
            <ArrowLeft
              className="size-4 transition-transform duration-300 motion-safe:group-hover:-translate-x-0.5 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

async function CollectionsGrid() {
  const collections = await getActiveCollections(3);

  if (collections.length === 0) {
    return (
      <EmptyState
        title="مجموعه‌ای در راه است"
        description="کالکشن‌های مونو به زودی اینجا معرفی می‌شوند؛ تا آن وقت می‌توانید فروشگاه را بگردید."
        showShopLink
      />
    );
  }

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      {collections.map((collection, index) => (
        <CollectionStory
          key={collection.slug}
          collection={collection}
          index={index}
        />
      ))}
    </div>
  );
}

async function NewArrivalsGrid() {
  const products = await getNewProducts(8);

  if (products.length === 0) {
    return (
      <EmptyState
        title="چیز تازه‌ای در راه است"
        description="قطعه‌های جدید مونو به زودی معرفی می‌شوند؛ تا آن وقت از مجموعهٔ فعلی دیدن کنید."
        showShopLink
      />
    );
  }

  return (
    <Reveal delay={0.05}>
      <ProductGrid products={products} />
    </Reveal>
  );
}

async function BestSellersRow() {
  const products = await getBestSellers(8);

  if (products.length === 0) {
    return (
      <EmptyState
        title="انتخاب‌های محبوب در راهند"
        description="پس از ثبت سفارش‌ها، پرفروش‌ترین قطعه‌ها اینجا نمایش داده می‌شوند."
        showShopLink
      />
    );
  }

  return (
    <Reveal delay={0.05}>
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scrollbar-thin sm:mx-0 sm:px-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-10 md:overflow-visible md:pb-0">
        {products.map((product) => (
          <ProductCard
            key={product.slug}
            product={product}
            className="min-w-[68%] shrink-0 snap-start sm:min-w-[42%] md:min-w-0 md:shrink"
            imageSizes="(min-width: 1280px) 254px, (min-width: 768px) calc(25vw - 34px), (min-width: 640px) calc(42vw - 27px), calc(68vw - 22px)"
          />
        ))}
      </div>
    </Reveal>
  );
}

async function RecommendedGrid() {
  const products = await getRecommendedProducts(4);

  if (products.length === 0) {
    return (
      <EmptyState
        title="پیشنهادی ویژه در راه است"
        description="محصولات منتخب مونو به‌زودی اینجا نمایش داده می‌شوند."
        showShopLink
      />
    );
  }

  return (
    <Reveal delay={0.05}>
      <ProductGrid products={products} />
    </Reveal>
  );
}

async function OffersSection() {
  const products = await getDiscountedProducts(4);

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-24">
      <Container className="flex flex-col gap-10">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl bg-primary text-primary-foreground">
            <div
              aria-hidden="true"
              className="absolute -inset-e-16 -top-16 -z-10 size-56 rounded-full border border-primary-foreground/15"
            />
            <div
              aria-hidden="true"
              className="absolute inset-e-20 -bottom-20 -z-10 size-40 rounded-full border border-primary-foreground/10"
            />
            <div className="flex flex-col gap-2 px-6 py-8 sm:px-12 sm:py-10">
              <p className="text-[11px] font-medium tracking-[0.4em] text-primary-foreground/70">
                MONO OFFERS
              </p>
              <h2 className="font-heading text-2xl font-extrabold sm:text-4xl">
                پیشنهادهای این هفته
              </h2>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.05}>
          <ProductGrid products={products} />
        </Reveal>
      </Container>
    </section>
  );
}

function BrandValues() {
  return (
    <section className="pb-16 sm:pb-24">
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
                <p className="font-heading text-base font-bold text-dark">
                  {title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function HomePromoStripFallback() {
  return (
    <Container className="pt-4 sm:pt-5" aria-hidden="true">
      <div className="h-14 rounded-2xl border border-primary/10 bg-secondary/30" />
    </Container>
  );
}

async function HomePromoStrip() {
  await connection();

  let promo: { text: string; code: string } | null = null;
  try {
    const status = await getPromoBannerDisplayStatus(new Date());
    if (status.visible) {
      promo = { text: status.settings.text, code: status.settings.code };
    }
  } catch (error) {
    console.error("[home] promo banner failed to load:", error);
    return null;
  }

  if (!promo) return null;

  return (
    <Container className="pt-4 sm:pt-5">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-[rgb(246_233_225/0.7)] px-4 py-3 sm:px-5">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
          <p className="text-sm leading-6 text-dark">{promo.text}</p>
          <PromoCodeButton code={promo.code} tone="dark" />
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
        >
          مشاهده همه فروشگاه
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </Container>
  );
}
export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <Hero />
      <Suspense fallback={<HomePromoStripFallback />}>
        <HomePromoStrip />
      </Suspense>

      <Section
        title="مجموعه‌ها"
        subtitle="قطعه‌هایی برای روزهای معمولی؛ از گردنبندهای ساده تا عینک‌هایی که هر روز همراهتان هستند."
      >
        <Suspense fallback={<CollectionsSkeleton />}>
          <CollectionsGrid />
        </Suspense>
      </Section>

      <Section title="تازه‌ها" href="/shop">
        <Suspense fallback={<GridSkeleton />}>
          <NewArrivalsGrid />
        </Suspense>
      </Section>

      <Section title="پرفروش‌ها" href="/shop" muted>
        <Suspense fallback={<GridSkeleton />}>
          <BestSellersRow />
        </Suspense>
      </Section>

      <Section title="پیشنهاد مونو" href="/shop">
        <Suspense fallback={<GridSkeleton />}>
          <RecommendedGrid />
        </Suspense>
      </Section>

      <Suspense fallback={<OffersSkeleton />}>
        <OffersSection />
      </Suspense>

      <BrandValues />
    </div>
  );
}