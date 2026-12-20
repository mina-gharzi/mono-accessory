import { z } from "zod";
import { prisma } from "@/server/db";

export const DEFAULT_SHIPPING_COST = 60_000;
export const DEFAULT_FREE_SHIPPING_THRESHOLD = 1_500_000;
export const DEFAULT_GIFT_FEE = 0;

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
