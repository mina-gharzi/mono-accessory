"use client";

import { useState, useTransition } from "react";
import { Loader2, ShoppingBag } from "lucide-react";
import { addToCart } from "@/app/cart/actions";
import { useCartSheet } from "@/components/cart/cart-sheet";
import { Button } from "@/components/ui/button";

export type AddableLookItem = {
  variantId: string;
  name: string;
};

type AddAllToCartButtonProps = {
  items: AddableLookItem[];
  skippedCount: number;
};

const variantHint = "برای این محصولات گزینه را در صفحه‌ی خودشان انتخاب کنید";

export function AddAllToCartButton({
  items,
  skippedCount,
}: AddAllToCartButtonProps) {
  const { openCart } = useCartSheet();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleAddAll() {
    if (isPending || items.length === 0) return;

    setError(null);
    const nextPath = `${window.location.pathname}${window.location.search}`;

    startTransition(async () => {
      const results = await Promise.all(
        items.map((item) => addToCart(item.variantId, 1, nextPath))
      );
      const failure = results.find((result) => !result.ok);

      if (failure && !failure.ok) {
        setError(failure.message);
      }

      if (results.some((result) => result.ok)) {
        openCart();
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {items.length > 0 ? (
          <Button
            type="button"
            size="sm"
            onClick={handleAddAll}
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? (
              <Loader2
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <ShoppingBag className="size-4" aria-hidden="true" />
            )}
            {isPending ? "در حال افزودن..." : "افزودن همه به سبد"}
          </Button>
        ) : null}

        {skippedCount > 0 ? (
          <p className="text-xs leading-5 text-muted-foreground">
            {variantHint}
          </p>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          aria-live="polite"
          className="text-xs leading-5 text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
