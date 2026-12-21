"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type Ref } from "react";
import { LayoutGrid } from "lucide-react";
import { buildShopHref, type ShopQuery } from "@/lib/shop-params";
import { cn } from "@/lib/utils";
import type { ShopCategory } from "@/server/products";

type CategoryChipsProps = {
  pathname: string;
  query: ShopQuery;
  categories: ShopCategory[];
};

export function CategoryChips({
  pathname,
  query,
  categories,
}: CategoryChipsProps) {
  const activeRef = useRef<HTMLAnchorElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const active = activeRef.current;
    if (!row || !active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rowRect = row.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const overflowLeft = activeRect.left < rowRect.left;
    const overflowRight = activeRect.right > rowRect.right;
    if (!overflowLeft && !overflowRight) return;

    const left = active.offsetLeft - row.clientWidth / 2 + active.clientWidth / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: "auto" });
  }, []);

  return (
    <nav aria-label="دسته‌بندی‌ها" className="-mx-4 sm:mx-0">
      <div
        ref={rowRef}
        className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:gap-3 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <CategoryChip
          ref={!query.category ? activeRef : undefined}
          href={buildShopHref(pathname, query, { category: null })}
          label="همه"
          active={!query.category}
          icon="all"
        />
        {categories.map((category) => (
          <CategoryChip
            key={category.slug}
            ref={query.category === category.slug ? activeRef : undefined}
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

type CategoryChipProps = {
  href: string;
  label: string;
  image?: string | null;
  active: boolean;
  icon?: "all";
};

function CategoryChip({
  ref,
  href,
  label,
  image,
  active,
  icon,
}: CategoryChipProps & { ref?: Ref<HTMLAnchorElement> }) {
  const initial = label.trim().slice(0, 1);

  return (
    <Link
      ref={ref}
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex h-11 shrink-0 snap-start items-center gap-2.5 rounded-full border px-3 pe-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-primary/15 bg-background text-foreground hover:bg-secondary/60",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full",
          active ? "bg-primary-foreground/15 text-primary-foreground" : "bg-secondary text-primary",
        )}
      >
        {icon === "all" ? (
          <LayoutGrid className="size-3.5" strokeWidth={1.8} />
        ) : image ? (
          <Image src={image} alt="" fill sizes="28px" className="object-cover" />
        ) : (
          <span className="text-[11px] font-semibold leading-none">{initial}</span>
        )}
      </span>
      <span className="whitespace-nowrap">{label}</span>
    </Link>
  );
}
