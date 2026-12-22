"use client";

import dynamic from "next/dynamic";

const ReviewForm = dynamic(
  () => import("./review-form").then((mod) => mod.ReviewForm),
  {
    loading: () => <ReviewFormFallback />,
  }
);

function ReviewFormFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5"
    >
      <div>
        <h2 className="font-heading text-lg font-bold text-dark">ثبت دیدگاه</h2>
        <p className="mt-1 text-sm leading-7 text-muted-foreground">
          تجربهٔ خود از این محصول را با دیگران به اشتراک بگذارید.
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium text-dark">امتیاز شما</legend>
        <div className="flex flex-row-reverse justify-end gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <span
              key={value}
              className="inline-flex size-10 items-center justify-center rounded-md text-muted-foreground/40"
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          ۱ ستاره کمترین و ۵ ستاره بیشترین امتیاز است.
        </p>
      </fieldset>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-dark">متن دیدگاه</span>
        <div className="min-h-28 w-full rounded-md border border-input bg-card px-3.5 py-3" />
        <p className="text-xs text-muted-foreground">
          ۰ از ۱٬۰۰۰ نویسه (حداقل ۱۰)
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground">
          ثبت دیدگاه
        </span>
        <p className="text-xs leading-6 text-muted-foreground">
          دیدگاه شما پس از تأیید مدیر نمایش داده می‌شود.
        </p>
      </div>
    </div>
  );
}

export function ReviewFormLazy({ productId }: { productId: string }) {
  return <ReviewForm productId={productId} />;
}
