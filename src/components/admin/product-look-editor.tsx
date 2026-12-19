"use client";

import { useId, useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { setProductLooksAction } from "@/app/admin/products/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProductOption } from "@/server/admin-products";

type SelectedLook = {
  id: string;
  name: string;
};

type ProductLookEditorProps = {
  productId: string;
  options: ProductOption[];
  initial: SelectedLook[];
};

// Keep in sync with MAX_PRODUCT_LOOKS in src/server/product-looks.ts.
const MAX_LOOKS = 4;
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .trim();
}

export function ProductLookEditor({
  productId,
  options,
  initial,
}: ProductLookEditorProps) {
  const searchId = useId();
  const [selected, setSelected] = useState<SelectedLook[]>(initial);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const results = useMemo(() => {
    const term = normalize(query);

    if (!term) return [];

    return options
      .filter(
        (option) =>
          option.id !== productId &&
          !selected.some((item) => item.id === option.id) &&
          normalize(option.name).includes(term)
      )
      .slice(0, 20);
  }, [options, productId, query, selected]);

  function add(item: ProductOption) {
    if (selected.length >= MAX_LOOKS) return;

    setSelected((current) => [...current, { id: item.id, name: item.name }]);
    setMessage(null);
  }

  function remove(id: string) {
    setSelected((current) => current.filter((item) => item.id !== id));
    setMessage(null);
  }

  function move(index: number, direction: -1 | 1) {
    setSelected((current) => {
      const next = [...current];
      const target = index + direction;

      if (target < 0 || target >= next.length) return current;

      [next[index], next[target]] = [next[target], next[index]];

      return next;
    });
    setMessage(null);
  }

  function save() {
    setMessage(null);

    startTransition(async () => {
      try {
        const result = await setProductLooksAction(
          productId,
          selected.map((item) => item.id)
        );

        setMessage(
          result.ok
            ? { tone: "success", text: "ست محصول با موفقیت ذخیره شد." }
            : { tone: "error", text: result.message }
        );
      } catch {
        setMessage({
          tone: "error",
          text: "ذخیرهٔ ست ناموفق بود. دوباره تلاش کنید.",
        });
      }
    });
  }

  return (
    <section
      aria-labelledby={`${searchId}-heading`}
      className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2
          id={`${searchId}-heading`}
          className="font-heading text-lg font-bold text-dark"
        >
          ست کن با
        </h2>
        <p className="text-xs leading-5 text-muted-foreground">
          تا {formatNumber(MAX_LOOKS)} محصول انتخاب کنید. ترتیب قرارگیری آن‌ها
          در فروشگاه حفظ می‌شود.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor={searchId}
          className="text-sm font-medium text-foreground"
        >
          جستجوی محصول
        </label>
        <Input
          id={searchId}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="نام محصول"
          autoComplete="off"
          disabled={isPending}
        />
      </div>

      {query.trim() ? (
        <div
          aria-live="polite"
          className="flex flex-col gap-1 rounded-md border border-border bg-background p-2"
        >
          {results.length === 0 ? (
            <p className="px-2 py-1.5 text-xs leading-5 text-muted-foreground">
              محصولی با این نام پیدا نشد.
            </p>
          ) : (
            results.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm"
              >
                <span className="min-w-0 truncate text-foreground">
                  {item.name}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`افزودن ${item.name} به ست`}
                  disabled={isPending || selected.length >= MAX_LOOKS}
                  onClick={() => add(item)}
                >
                  <Plus className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ))
          )}
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">
          محصولات انتخاب‌شده ({formatNumber(selected.length)} از{" "}
          {formatNumber(MAX_LOOKS)})
        </p>

        {selected.length === 0 ? (
          <p className="rounded-md border border-dashed border-border bg-background px-4 py-6 text-center text-sm text-muted-foreground">
            هیچ محصولی به ست اضافه نشده است.
          </p>
        ) : (
          <ol className="flex flex-col gap-2">
            {selected.map((item, index) => (
              <li
                key={item.id}
                className="flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2"
              >
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatNumber(index + 1)}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                  {item.name}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`جابجایی ${item.name} به بالا`}
                  disabled={isPending || index === 0}
                  onClick={() => move(index, -1)}
                  className={focusRing}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`جابجایی ${item.name} به پایین`}
                  disabled={isPending || index === selected.length - 1}
                  onClick={() => move(index, 1)}
                  className={focusRing}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`حذف ${item.name} از ست`}
                  disabled={isPending}
                  onClick={() => remove(item.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {message ? (
        <p
          role={message.tone === "error" ? "alert" : "status"}
          aria-live="polite"
          className={cn(
            "text-xs leading-5",
            message.tone === "error" ? "text-destructive" : "text-primary"
          )}
        >
          {message.text}
        </p>
      ) : null}

      <div>
        <Button
          type="button"
          onClick={save}
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending ? (
            <Loader2
              className="size-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : null}
          {isPending ? "در حال ذخیره..." : "ذخیرهٔ ست"}
        </Button>
      </div>
    </section>
  );
}
