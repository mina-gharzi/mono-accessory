import { cn } from "@/lib/utils";

type ProductImagePlaceholderProps = {
  className?: string;
  iconClassName?: string;
};

export function ProductImagePlaceholder({
  className,
  iconClassName,
}: ProductImagePlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 flex items-center justify-center overflow-hidden bg-[linear-gradient(180deg,rgb(246_233_225)_0%,rgb(255_249_242)_52%,rgb(239_223_214)_100%)]",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-x-[18%] top-[14%] bottom-[10%] rounded-t-full border border-primary/15" />
      <div className="pointer-events-none absolute inset-x-[28%] top-[26%] bottom-[20%] rounded-t-full border border-primary/10" />
      <span
        className={cn(
          "relative font-heading text-2xl font-bold tracking-[0.28em] text-primary/20 sm:text-3xl",
          iconClassName,
        )}
      >
        MONO
      </span>
    </div>
  );
}
