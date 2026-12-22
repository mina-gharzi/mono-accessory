"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Loader2, Plus } from "lucide-react";
import { addToCart } from "@/app/cart/actions";
import { useCartSheet } from "@/components/cart/cart-sheet";
import { ProductImagePlaceholder } from "@/components/product-image-placeholder";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export type CartUpsellItem = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: { url: string; alt: string } | null;
  addableVariantId: string | null;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function CartUpsell({ items }: { items: CartUpsellItem[] }) {
  if (items.length === 0) return null;

  return (
    <section
      aria-label="برای تکمیل ست"
      className="rounded-lg border border-border bg-card px-5 py-5 sm:px-6"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-base font-bold text-dark">
          برای تکمیل ست
        </h2>
        <p className="text-xs leading-6 text-muted-foreground">
          قطعه‌هایی که می‌توانند ست سبد خریدتان را کامل کنند.
        </p>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id}>
            <CartUpsellCard item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function CartUpsellCard({ item }: { item: CartUpsellItem }) {
  const { openCart } = useCartSheet();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const href = `/product/${item.slug}`;

  function handleAdd() {
    const variantId = item.addableVariantId;
    if (!variantId || isPending) return;

    setError(null);
    const nextPath = `${window.location.pathname}${window.location.search}`;

    startTransition(async () => {
      const result = await addToCart(variantId, 1, nextPath);

      if (!result.ok) {
        setError(result.message);
        return;
      }

      openCart();
    });
  }

  return (
    <div className="flex h-full items-center gap-3 rounded-md border border-border bg-background p-2.5">
      <Link
        href={href}
        aria-label={`مشاهدهٔ ${item.name}`}
        className={cn(
          "relative size-16 shrink-0 overflow-hidden rounded-md bg-secondary/60 sm:size-20",
          focusRing
        )}
      >
        <ProductImagePlaceholder iconClassName="size-5" />
        {item.image && !imageFailed ? (
          <Image
            src={item.image.url}
            alt={item.image.alt}
            fill
            sizes="80px"
            className="object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : null}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1 text-start">
        <Link
          href={href}
          className={cn(
            "line-clamp-1 text-xs font-medium text-foreground transition-colors hover:text-primary motion-reduce:transition-none",
            focusRing
          )}
        >
          {item.name}
        </Link>
        <span className="text-xs font-semibold text-primary">
          {formatPrice(item.price)}
        </span>

        {item.addableVariantId ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isPending}
            aria-busy={isPending}
            aria-label={`افزودن ${item.name} به سبد خرید`}
            onClick={handleAdd}
            className="mt-0.5 h-8 w-fit gap-1 px-2.5 text-xs"
          >
            {isPending ? (
              <Loader2
                className="size-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Plus className="size-3.5" aria-hidden="true" />
            )}
            افزودن
          </Button>
        ) : (
          <Link
            href={href}
            aria-label={`انتخاب گزینه برای ${item.name}`}
            className={cn(
              "mt-0.5 inline-flex h-8 w-fit items-center text-xs font-medium text-primary underline-offset-4 transition-colors hover:underline motion-reduce:transition-none",
              focusRing
            )}
          >
            انتخاب گزینه
          </Link>
        )}

        {error ? (
          <p
            role="alert"
            aria-live="polite"
            className="text-[11px] leading-4 text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
