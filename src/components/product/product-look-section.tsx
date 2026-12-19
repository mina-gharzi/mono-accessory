import { AddAllToCartButton } from "@/components/product/add-all-to-cart-button";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/section-heading";
import { ProductGrid } from "@/components/shop/product-grid";
import type { ProductLookItem } from "@/server/product-looks";

export function ProductLookSection({ items }: { items: ProductLookItem[] }) {
  if (items.length === 0) return null;

  const addable = items.flatMap((item) =>
    item.addableVariantId
      ? [{ variantId: item.addableVariantId, name: item.name }]
      : []
  );

  return (
    <section
      aria-label="ست کن با"
      className="border-t border-border pt-10"
    >
      <SectionHeading
        title="ست کن با"
        subtitle="قطعه‌هایی که کنار این محصول عالی به نظر میرسند."
      />

      <div className="mt-5">
        <AddAllToCartButton
          items={addable}
          skippedCount={items.length - addable.length}
        />
      </div>

      <Reveal delay={0.05} className="mt-6">
        <ProductGrid products={items} />
      </Reveal>
    </section>
  );
}
