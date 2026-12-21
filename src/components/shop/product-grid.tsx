import { ProductCard, type ProductCardProduct } from "@/components/product-card";
import { ProductCardSkeleton } from "@/components/skeletons";
import { SHOP_PAGE_SIZE } from "@/lib/shop-params";

const gridClassName =
  "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4";

export function ProductGrid({ products }: { products: ProductCardProduct[] }) {
  return (
    <div className={gridClassName}>
      {products.map((product, index) => (
        <ProductCard key={product.slug} product={product} index={index} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({
  count = SHOP_PAGE_SIZE,
}: {
  count?: number;
}) {
  return (
    <div className={gridClassName} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

function CategoryChipSkeleton({ width }: { width: string }) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-2.5 rounded-full border border-primary/10 bg-background px-3 pe-4">
      <div className="size-7 shrink-0 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
      <div className={`h-3 animate-pulse rounded-sm bg-muted motion-reduce:animate-none ${width}`} />
    </div>
  );
}

export function ShopResultsSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-1.5">
          <div className="h-4 w-8 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
          <div className="h-3 w-3 animate-pulse rounded-sm bg-muted/70 motion-reduce:animate-none" />
          <div className="h-4 w-12 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-end justify-between gap-4">
            <div className="h-9 w-36 animate-pulse rounded-sm bg-muted motion-reduce:animate-none sm:h-10 sm:w-44" />
            <div className="h-4 w-16 animate-pulse rounded-sm bg-muted/70 motion-reduce:animate-none" />
          </div>
          <div className="hidden h-4 w-72 animate-pulse rounded-sm bg-muted/60 motion-reduce:animate-none sm:block" />
        </div>
      </div>

      <div className="-mx-4 sm:mx-0">
        <div className="flex gap-2 overflow-hidden px-4 sm:gap-3 sm:px-0">
          <CategoryChipSkeleton width="w-6" />
          <CategoryChipSkeleton width="w-10" />
          <CategoryChipSkeleton width="w-12" />
          <CategoryChipSkeleton width="w-8" />
          <CategoryChipSkeleton width="w-14" />
          <CategoryChipSkeleton width="w-10" />
          <CategoryChipSkeleton width="w-12" />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="hidden h-[28rem] rounded-md border border-primary/15 bg-muted/20 motion-reduce:animate-none lg:block" />
        <div className="flex min-w-0 flex-col gap-4">
          <div className="border-b border-primary/15 py-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="h-11 min-w-0 flex-1 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
              <div className="h-11 w-[8.5rem] shrink-0 animate-pulse rounded-md bg-muted motion-reduce:animate-none sm:w-44" />
              <div className="h-11 w-11 shrink-0 animate-pulse rounded-md bg-muted motion-reduce:animate-none sm:w-20 lg:hidden" />
            </div>
          </div>
          <ProductGridSkeleton />
        </div>
      </div>
    </div>
  );
}
