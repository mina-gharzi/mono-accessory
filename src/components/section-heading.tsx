import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  numeral?: string;
  className?: string;
};

export function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel = "مشاهدهٔ همه",
  numeral,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline gap-3">
          {numeral ? (
            <span
              aria-hidden="true"
              className="font-heading text-xs font-semibold tracking-[0.18em] text-primary/45"
            >
              {numeral}
            </span>
          ) : null}
          <h2 className="font-heading text-2xl font-extrabold text-dark sm:text-3xl">
            {title}
          </h2>
        </div>
        {subtitle ? (
          <p className="max-w-xl text-sm leading-7 text-muted-foreground">
            {subtitle}
          </p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-medium text-primary transition-colors hover:text-primary/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <span>{linkLabel}</span>
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
        </Link>
      ) : null}
    </div>
  );
}
