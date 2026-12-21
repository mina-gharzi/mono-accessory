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
    <div className="flex w-[4.75rem] shrink-0 flex-col items-center gap-2.5 sm:w-[6.25rem]">
      <div className="arch-frame aspect-[3/4] w-full animate-pulse bg-muted motion-reduce:animate-none" />
      <div className="h-3 w-10 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
    </div>
  );
}

export function ShopResultsSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-hidden="true">
      <div className="-mx-4 sm:mx-0">
        <div className="flex gap-4 overflow-hidden px-4 sm:gap-6 sm:px-0">
          {Array.from({ length: 6 }, (_, index) => (
            <CategoryTileSkeleton key={index} />
          ))}
        </div>
      </div>

      <div className="h-12 animate-pulse bg-muted/70 motion-reduce:animate-none" />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="hidden h-[28rem] w-64 shrink-0 border border-primary/10 bg-muted/30 motion-reduce:animate-none lg:block" />
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="border-b border-primary/12 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="h-7 w-28 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
              <div className="h-10 w-36 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
            </div>
          </div>
          <ProductGridSkeleton />
        </div>
      </div>
    </div>
  );
}
