import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  showShopLink?: boolean;
  className?: string;
};

export function EmptyState({
  title,
  description,
  action,
  icon,
  showShopLink = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/60 px-6 py-14 text-center",
        className
      )}
    >
      <div
        className="mb-4 flex size-12 items-center justify-center rounded-full bg-secondary text-primary"
        aria-hidden="true"
      >
        {icon ?? <PackageOpen className="size-5" />}
      </div>
      <h2 className="font-heading text-lg font-bold text-dark">{title}</h2>
      {description ? (
        <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action || showShopLink ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {action}
          {showShopLink ? (
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-primary hover:text-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              بازگشت به فروشگاه
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
