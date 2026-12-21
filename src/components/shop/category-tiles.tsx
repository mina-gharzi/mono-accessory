import Image from "next/image";
import Link from "next/link";
import { buildShopHref, type ShopQuery } from "@/lib/shop-params";
import { cn } from "@/lib/utils";
import type { ShopCategory } from "@/server/products";

type CategoryTilesProps = {
  pathname: string;
  query: ShopQuery;
  categories: ShopCategory[];
  showAll?: boolean;
  className?: string;
};

export function CategoryTiles({
  pathname,
  query,
  categories,
  showAll = true,
  className,
}: CategoryTilesProps) {
  return (
    <nav aria-label="دسته‌بندی‌ها" className={cn("-mx-4 sm:mx-0", className)}>
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:gap-6 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {showAll ? (
          <CategoryTile
            href={buildShopHref(pathname, query, { category: null })}
            label="همه"
            active={!query.category}
          />
        ) : null}
        {categories.map((category) => (
          <CategoryTile
            key={category.slug}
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

export function CategoryTile({
  href,
  label,
  image,
  active = false,
}: {
  href: string;
  label: string;
  image?: string | null;
  active?: boolean;
}) {
  const initial = label.trim().slice(0, 1);

  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className="group flex w-[4.75rem] shrink-0 snap-start flex-col items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:w-[6.25rem]"
    >
      <div
        className={cn(
          "arch-frame relative aspect-[3/4] w-full bg-secondary/50 transition-[box-shadow,border-color] duration-300 motion-reduce:transition-none",
          active
            ? "border-primary/35 ring-1 ring-primary ring-offset-4 ring-offset-background"
            : "group-hover:border-primary/28",
        )}
      >
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 640px) 100px, 76px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(180deg,rgb(246_233_225)_0%,rgb(255_249_242)_100%)]"
          >
            <span className="font-heading text-2xl font-bold text-primary/35 sm:text-3xl">
              {initial}
            </span>
          </div>
        )}
      </div>
      <span
        className={cn(
          "max-w-full truncate text-[11px] tracking-[0.01em] transition-colors sm:text-xs",
          active ? "font-semibold text-primary" : "text-muted-foreground group-hover:text-foreground",
        )}
      >
        {label}
      </span>
    </Link>
  );
}
