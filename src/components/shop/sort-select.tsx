"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildShopHref,
  isSortValue,
  SORT_LABELS,
  SORT_VALUES,
  type ShopQuery,
} from "@/lib/shop-params";

type SortSelectProps = {
  pathname: string;
  query: ShopQuery;
};

export function SortSelect({ pathname, query }: SortSelectProps) {
  const router = useRouter();

  return (
    <Select
      value={query.sort}
      onValueChange={(value) => {
        if (isSortValue(value)) {
          router.push(buildShopHref(pathname, query, { sort: value }));
        }
      }}
    >
      <SelectTrigger
        className="h-11 w-[8.5rem] shrink-0 rounded-md border-primary/15 bg-background px-2.5 text-sm shadow-none sm:w-44 sm:px-3"
        aria-label="مرتب‌سازی محصولات"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {SORT_VALUES.map((value) => (
          <SelectItem key={value} value={value}>
            {SORT_LABELS[value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
