import { connection } from "next/server";
import { formatPrice } from "@/lib/format";
import { getShippingSettings } from "@/server/pricing";

export function AnnouncementBarFallback() {
  return <div className="h-8 bg-dark" aria-hidden="true" />;
}

export async function AnnouncementBar() {
  await connection();
  const settings = await getShippingSettings();

  const freeShippingText =
    Number.isFinite(settings.freeShippingThreshold) &&
    settings.freeShippingThreshold > 0
      ? `ارسال رایگان برای سفارش‌های ${formatPrice(settings.freeShippingThreshold)}`
      : null;

  if (!freeShippingText) {
    return <div className="h-8" aria-hidden="true" />;
  }

  return (
    <div className="flex h-8 items-center justify-center overflow-hidden bg-dark px-4 text-center text-[11px] font-medium leading-none text-primary-foreground">
      <p className="truncate">{freeShippingText}</p>
    </div>
  );
}
