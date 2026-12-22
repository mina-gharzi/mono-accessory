"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import type { AddableLookItem } from "./add-all-to-cart-button";

const AddAllToCartButton = dynamic(
  () => import("./add-all-to-cart-button").then((mod) => mod.AddAllToCartButton)
);

const variantHint = "برای این محصولات گزینه را در صفحه‌ی خودشان انتخاب کنید";

function AddAllToCartFallback({
  hasItems,
  skippedCount,
}: {
  hasItems: boolean;
  skippedCount: number;
}) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {hasItems ? (
          <span className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-md bg-primary px-3.5 text-xs font-medium text-primary-foreground">
            افزودن همه به سبد
          </span>
        ) : null}
        {skippedCount > 0 ? (
          <p className="text-xs leading-5 text-muted-foreground">
            {variantHint}
          </p>
        ) : null}
      </div>
    </div>
  );
}

type AddAllToCartLazyProps = {
  items: AddableLookItem[];
  skippedCount: number;
};

export function AddAllToCartLazy({
  items,
  skippedCount,
}: AddAllToCartLazyProps) {
  if (items.length === 0 && skippedCount === 0) return null;

  return (
    <Suspense
      fallback={
        <AddAllToCartFallback
          hasItems={items.length > 0}
          skippedCount={skippedCount}
        />
      }
    >
      <AddAllToCartButton items={items} skippedCount={skippedCount} />
    </Suspense>
  );
}
