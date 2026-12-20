import { formatPrice } from "@/lib/format";
import { getShippingSettings } from "@/server/pricing";

export function AnnouncementBarFallback() {
  return <div className="h-8 bg-dark" aria-hidden="true" />;
}

export async function AnnouncementBar() {
  const { freeShippingThreshold } = await getShippingSettings();

  if (
    !Number.isFinite(freeShippingThreshold) ||
    freeShippingThreshold <= 0
  ) {
    return <div className="h-8" aria-hidden="true" />;
  }

  return (
    <div className="flex h-8 items-center justify-center overflow-hidden bg-dark px-4 text-center text-[11px] font-medium leading-none text-primary-foreground">
      <p className="truncate">
        ارسال رایگان برای خرید بالای {formatPrice(freeShippingThreshold)}
      </p>
    </div>
  );
}
