import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/server/db";
import { withReadRetry } from "@/server/db-retry";
import { toEnglishDigits } from "@/server/auth/mobile";
import { DEFAULT_LOW_STOCK_THRESHOLD } from "@/lib/stock";
import { CACHE_TAGS } from "./cache-tags";

function normalizePromoCode(value: string): string {
  return toEnglishDigits(value).trim().toUpperCase();
}

export const DEFAULT_SHIPPING_COST = 60_000;
export const DEFAULT_FREE_SHIPPING_THRESHOLD = 1_500_000;
export const DEFAULT_GIFT_FEE = 0;
export { DEFAULT_LOW_STOCK_THRESHOLD };

export type ShippingSettings = {
  shippingCost: number;
  freeShippingThreshold: number;
  giftFee: number;
};

export type CalculateTotalsInput = {
  subtotal: number;
  discountAmount?: number;
  shippingCost: number;
  freeShippingThreshold: number;
  giftFee?: number;
  isGift?: boolean;
};

export type CartTotals = {
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  giftFee: number;
  total: number;
  amountToFreeShipping: number;
};

function safeAmount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
}

export function calculateTotals({
  subtotal,
  discountAmount = 0,
  shippingCost,
  freeShippingThreshold,
  giftFee = 0,
  isGift = false,
}: CalculateTotalsInput): CartTotals {
  const safeSubtotal = safeAmount(subtotal);
  const safeDiscount = Math.min(safeAmount(discountAmount), safeSubtotal);
  const discountedSubtotal = safeSubtotal - safeDiscount;
  const safeShippingCost = safeAmount(shippingCost);
  const safeThreshold = safeAmount(freeShippingThreshold);
  const shipping =
    discountedSubtotal === 0 || discountedSubtotal >= safeThreshold
      ? 0
      : safeShippingCost;
  const appliedGiftFee = isGift ? safeAmount(giftFee) : 0;

  return {
    subtotal: safeSubtotal,
    discountAmount: safeDiscount,
    shippingCost: shipping,
    giftFee: appliedGiftFee,
    total: discountedSubtotal + shipping + appliedGiftFee,
    amountToFreeShipping: Math.max(0, safeThreshold - discountedSubtotal),
  };
}

export const settingAmountSchema = z.coerce.number().int().nonnegative();

function parseSettingAmount(
  value: string | undefined,
  fallback: number
): number {
  const parsed = settingAmountSchema.safeParse(value);

  return parsed.success ? parsed.data : fallback;
}

export function resolveShippingSettings(
  rows: { key: string; value: string }[]
): ShippingSettings {
  const values = new Map(rows.map((row) => [row.key, row.value]));

  return {
    shippingCost: parseSettingAmount(
      values.get("shippingCost"),
      DEFAULT_SHIPPING_COST
    ),
    freeShippingThreshold: parseSettingAmount(
      values.get("freeShippingThreshold"),
      DEFAULT_FREE_SHIPPING_THRESHOLD
    ),
    giftFee: parseSettingAmount(values.get("giftFee"), DEFAULT_GIFT_FEE),
  };
}

export async function getShippingSettings(): Promise<ShippingSettings> {
  const rows = await prisma.setting.findMany({
    where: {
      key: { in: ["shippingCost", "freeShippingThreshold", "giftFee"] },
    },
    select: { key: true, value: true },
  });

  return resolveShippingSettings(rows);
}

export async function getLowStockThreshold(): Promise<number> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.products);

  const row = await withReadRetry(() =>
    prisma.setting.findUnique({
      where: { key: "lowStockThreshold" },
      select: { value: true },
    })
  );

  if (!row) return DEFAULT_LOW_STOCK_THRESHOLD;
  const parsed = settingAmountSchema.safeParse(row.value);
  return parsed.success ? parsed.data : DEFAULT_LOW_STOCK_THRESHOLD;
}


export type PromoBannerSettings = {
  enabled: boolean;
  text: string;
  code: string;
  endsAt: string;
};

export type PromoBannerSettingsValues = {
  promoBannerEnabled: string;
  promoBannerText: string;
  promoBannerCode: string;
  promoBannerEndsAt: string;
};

export const promoBannerSettingsSchema = z
  .object({
    promoBannerEnabled: z
      .string()
      .optional()
      .transform((value) => value === "true" || value === "on"),
    promoBannerText: z.string().trim().max(80, "متن بنر حداکثر ۸۰ نویسه باشد."),
    promoBannerCode: z
      .string()
      .trim()
      .transform((value) => normalizePromoCode(value))
      .refine((value) => value.length <= 20, "کد تخفیف نامعتبر است."),
    promoBannerEndsAt: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (!data.promoBannerEnabled) return;

    if (!data.promoBannerText) {
      ctx.addIssue({
        code: "custom",
        path: ["promoBannerText"],
        message: "متن بنر را وارد کنید.",
      });
    }

    if (!data.promoBannerCode) {
      ctx.addIssue({
        code: "custom",
        path: ["promoBannerCode"],
        message: "کد تخفیف را انتخاب کنید.",
      });
    }

    if (data.promoBannerEndsAt) {
      const endsAt = parsePromoEndsAt(data.promoBannerEndsAt);
      if (!endsAt) {
        ctx.addIssue({
          code: "custom",
          path: ["promoBannerEndsAt"],
          message: "تاریخ پایان نامعتبر است.",
        });
      } else if (endsAt.getTime() < Date.now()) {
        ctx.addIssue({
          code: "custom",
          path: ["promoBannerEndsAt"],
          message: "تاریخ پایان باید در آینده باشد.",
        });
      }
    }
  });

export const PROMO_BANNER_SETTING_KEYS = [
  "promoBannerEnabled",
  "promoBannerText",
  "promoBannerCode",
  "promoBannerEndsAt",
] as const;

const TEHRAN_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const tehranDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function toTehranDateInput(value: Date): string {
  return tehranDateFormatter.format(value);
}

export function parsePromoEndsAt(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!TEHRAN_DATE_RE.test(trimmed)) return null;

  const date = new Date(`${trimmed}T23:59:59.999+03:30`);
  if (Number.isNaN(date.getTime()) || toTehranDateInput(date) !== trimmed) {
    return null;
  }

  return date;
}

export function resolvePromoBannerSettings(
  rows: { key: string; value: string }[]
): PromoBannerSettings {
  const values = new Map(rows.map((row) => [row.key, row.value]));
  const endsAt = (values.get("promoBannerEndsAt") ?? "").trim();

  return {
    enabled: (values.get("promoBannerEnabled") ?? "").trim() === "true",
    text: (values.get("promoBannerText") ?? "").trim().slice(0, 80),
    code: normalizePromoCode(values.get("promoBannerCode") ?? ""),
    endsAt,
  };
}

export async function getPromoBannerSettings(): Promise<PromoBannerSettings> {
  const rows = await withReadRetry(() =>
    prisma.setting.findMany({
      where: { key: { in: [...PROMO_BANNER_SETTING_KEYS] } },
      select: { key: true, value: true },
    })
  );

  return resolvePromoBannerSettings(rows);
}

export type PromoDiscountState = {
  isActive: boolean;
  expiresAt: Date | null;
  usageLimit: number | null;
  usedCount: number;
};

export function isDiscountUsableForPromo(
  discount: PromoDiscountState,
  now: Date
): boolean {
  if (!discount.isActive) return false;
  if (discount.expiresAt && discount.expiresAt.getTime() < now.getTime()) {
    return false;
  }
  if (discount.usageLimit !== null && discount.usedCount >= discount.usageLimit) {
    return false;
  }
  return true;
}

export type PromoBannerVisibilityReason =
  | "disabled"
  | "missing-text"
  | "missing-code"
  | "invalid-ends-at"
  | "expired"
  | "code-not-found"
  | "code-inactive"
  | "discount-expired"
  | "usage-exhausted"
  | "visible";

export function getPromoBannerVisibilityReason(input: {
  settings: PromoBannerSettings;
  discount: PromoDiscountState | null;
  now: Date;
}): PromoBannerVisibilityReason {
  const { settings, discount, now } = input;
  if (!settings.enabled) return "disabled";
  if (!settings.text.trim()) return "missing-text";
  if (!settings.code.trim()) return "missing-code";

  const endsAt = parsePromoEndsAt(settings.endsAt);
  if (settings.endsAt && !endsAt) return "invalid-ends-at";
  if (endsAt && endsAt.getTime() < now.getTime()) return "expired";

  if (!discount) return "code-not-found";
  if (!discount.isActive) return "code-inactive";
  if (discount.expiresAt && discount.expiresAt.getTime() < now.getTime()) {
    return "discount-expired";
  }
  if (discount.usageLimit !== null && discount.usedCount >= discount.usageLimit) {
    return "usage-exhausted";
  }

  return "visible";
}

export function isPromoBannerVisible(input: {
  settings: PromoBannerSettings;
  discount: PromoDiscountState | null;
  now: Date;
}): boolean {
  return getPromoBannerVisibilityReason(input) === "visible";
}

export type ActivePromoBanner = {
  text: string;
  code: string;
};

export type PromoBannerDisplayStatus = {
  settings: PromoBannerSettings;
  visible: boolean;
  reason: PromoBannerVisibilityReason;
  discount: PromoDiscountState | null;
};

export async function getPromoBannerDisplayStatus(
  now: Date
): Promise<PromoBannerDisplayStatus> {
  const settings = await getPromoBannerSettings();
  const code = normalizePromoCode(settings.code);
  const normalizedSettings = { ...settings, code };

  if (!normalizedSettings.enabled || !normalizedSettings.text || !normalizedSettings.code) {
    return {
      settings: normalizedSettings,
      visible: false,
      reason: getPromoBannerVisibilityReason({
        settings: normalizedSettings,
        discount: null,
        now,
      }),
      discount: null,
    };
  }

  const endsAt = parsePromoEndsAt(normalizedSettings.endsAt);
  if (normalizedSettings.endsAt && !endsAt) {
    return {
      settings: normalizedSettings,
      visible: false,
      reason: "invalid-ends-at",
      discount: null,
    };
  }
  if (endsAt && endsAt.getTime() < now.getTime()) {
    return {
      settings: normalizedSettings,
      visible: false,
      reason: "expired",
      discount: null,
    };
  }

  const discount = await withReadRetry(() =>
    prisma.discount.findUnique({
      where: { code: normalizedSettings.code },
      select: {
        isActive: true,
        expiresAt: true,
        usageLimit: true,
        usedCount: true,
      },
    })
  );

  const reason = getPromoBannerVisibilityReason({
    settings: normalizedSettings,
    discount,
    now,
  });

  return {
    settings: normalizedSettings,
    visible: reason === "visible",
    reason,
    discount,
  };
}

export async function getActivePromoBanner(
  now: Date
): Promise<ActivePromoBanner | null> {
  const status = await getPromoBannerDisplayStatus(now);
  return status.visible
    ? { text: status.settings.text, code: status.settings.code }
    : null;
}
