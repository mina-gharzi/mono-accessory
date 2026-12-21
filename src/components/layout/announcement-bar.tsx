import { connection } from "next/server";
import { PromoCodeButton } from "@/components/layout/promo-code-button";
import { formatPrice } from "@/lib/format";
import { getActivePromoBanner, getShippingSettings } from "@/server/pricing";

export function AnnouncementBarFallback() {
  return <div className="h-8 bg-dark" aria-hidden="true" />;
}

export async function AnnouncementBar() {
  await connection();
  const now = new Date();
  const [settings, promo] = await Promise.all([
    getShippingSettings(),
    getActivePromoBanner(now),
  ]);

  const freeShippingText =
    Number.isFinite(settings.freeShippingThreshold) &&
    settings.freeShippingThreshold > 0
      ? `ارسال رایگان برای خرید بالای ${formatPrice(settings.freeShippingThreshold)}`
      : null;

  if (!promo && !freeShippingText) {
    return <div className="h-8" aria-hidden="true" />;
  }

  return (
    <div className="flex h-8 items-center justify-center overflow-hidden bg-dark px-4 text-center text-[11px] font-medium leading-none text-primary-foreground">
      {promo ? (
        <>
          <div className="flex min-w-0 items-center gap-2">
            <p className="truncate">{promo.text}</p>
            <PromoCodeButton
              code={promo.code}
              tone="light"
              className="shrink-0"
            />
          </div>
          {freeShippingText ? (
            <div className="hidden items-center md:flex">
              <span
                className="mx-3 h-3 w-px bg-primary-foreground/25"
                aria-hidden="true"
              />
              <p className="truncate">{freeShippingText}</p>
            </div>
          ) : null}
        </>
      ) : (
        <p className="truncate">{freeShippingText}</p>
      )}
    </div>
  );
}
