import Link from "next/link";
import { ProductCardImage } from "@/components/product-card-image";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { formatPrice } from "@/lib/format";
import { getLowStockState } from "@/lib/stock";
import { cn } from "@/lib/utils";
import { getLowStockThreshold } from "@/server/pricing";

export type ProductCardProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  image: { url: string; alt: string } | null;
  secondImage: { url: string; alt: string } | null;
  inStock: boolean;
  totalStock: number;
  isNew: boolean;
};

const percentFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 0,
});

const indexFormatter = new Intl.NumberFormat("fa-IR", {
  minimumIntegerDigits: 2,
  useGrouping: false,
});

type ProductCardProps = {
  product: ProductCardProduct;
  index?: number;
  className?: string;
  imageSizes?: string;
};

export async function ProductCard({
  product,
  index,
  className,
  imageSizes,
}: ProductCardProps) {
  const threshold = await getLowStockThreshold();
  const isLow = getLowStockState(product.totalStock, threshold).isLow;
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round((1 - product.price / product.compareAtPrice) * 100)
      : null;

  return (
    <article
      className={cn(
        "group product-card relative flex flex-col gap-3",
        className,
      )}
    >
      <Link
        href={`/product/${product.slug}`}
        aria-label={`مشاهدهٔ ${product.name}`}
        className="absolute inset-0 z-10 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      />

      <div className="relative aspect-[4/5]">
        <div className="arch-frame absolute inset-0 bg-secondary/50">
          <ProductCardImage
            image={product.image}
            secondImage={product.secondImage}
            inStock={product.inStock}
            sizes={imageSizes}
          />

          {!product.inStock ? (
            <span className="absolute inset-x-0 bottom-0 z-10 border-t border-primary/10 bg-background/92 py-2 text-center text-[11px] font-medium text-foreground backdrop-blur-sm">
              ناموجود
            </span>
          ) : null}
        </div>

        {discount || product.isNew ? (
          <div
            className={cn(
              "pointer-events-none absolute start-3 z-20 flex items-center gap-1.5",
              product.inStock ? "bottom-3" : "bottom-14",
            )}
          >
            {discount ? (
              <span className="rounded-full bg-dark px-2.5 py-1 text-xs font-semibold text-[#FFF9F2] shadow-sm">
                {percentFormatter.format(discount)}٪
              </span>
            ) : null}
            {product.isNew ? (
              <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
                جدید
              </span>
            ) : null}
          </div>
        ) : null}

        <WishlistButton
          productId={product.id}
          productName={product.name}
          className="absolute end-3 top-10 z-20 size-10 rounded-full border border-primary/10 bg-background/94 text-foreground/80 shadow-sm backdrop-blur-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none sm:top-12"
          iconClassName="size-[18px]"
        />
      </div>

      <div className="flex items-start justify-between gap-3 px-0.5">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="line-clamp-1 text-[13px] font-medium leading-6 text-foreground sm:text-sm">
            {product.name}
          </h3>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-sm font-semibold tracking-[-0.01em] text-dark">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice ? (
              <span className="text-[11px] text-muted-foreground line-through decoration-primary/30">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
          </div>
          {isLow ? (
            <p className="text-[11px] leading-4 text-muted-foreground">
              کم‌موجود
            </p>
          ) : null}
        </div>

        {typeof index === "number" ? (
          <span
            aria-hidden="true"
            className="shrink-0 pt-0.5 text-[11px] font-medium tabular-nums tracking-[0.12em] text-primary/70"
          >
            {indexFormatter.format(index + 1)}
          </span>
        ) : null}
      </div>
    </article>
  );
}
