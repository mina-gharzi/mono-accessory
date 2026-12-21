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

function CategoryTileSkeleton() {
  return (
    <div className="flex w-[4.5rem] shrink-0 flex-col items-center gap-2 sm:w-24">
      <div className="arch-frame aspect-[3/4] w-full animate-pulse bg-muted motion-reduce:animate-none" />
      <div className="h-3 w-10 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
      <div className="h-2.5 w-6 animate-pulse rounded-sm bg-muted/70 motion-reduce:animate-none" />
    </div>
  );
}

export function ShopResultsSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-hidden="true">
      <div className="-mx-4 sm:mx-0">
        <div className="flex gap-3 overflow-hidden px-4 sm:justify-center sm:gap-5 sm:px-0">
          {Array.from({ length: 7 }, (_, index) => (
            <CategoryTileSkeleton key={index} />
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="hidden h-[28rem] rounded-md border border-primary/15 bg-muted/20 motion-reduce:animate-none lg:block" />
        <div className="flex min-w-0 flex-col gap-4">
          <div className="border-b border-primary/15 py-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="h-11 min-w-0 flex-1 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
              <div className="h-11 w-[9.5rem] shrink-0 animate-pulse rounded-md bg-muted motion-reduce:animate-none sm:w-44" />
              <div className="h-11 w-20 shrink-0 animate-pulse rounded-md bg-muted motion-reduce:animate-none lg:hidden" />
            </div>
            <div className="mt-2 h-3 w-20 animate-pulse rounded-sm bg-muted/70 motion-reduce:animate-none" />
          </div>
          <ProductGridSkeleton />
        </div>
      </div>
    </div>
  );
}
