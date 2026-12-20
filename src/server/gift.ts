import { z } from "zod";

const INVALID_GIFT_MESSAGE = "پیام هدیه حداکثر ۲۰۰ کاراکتر می‌تواند باشد.";

export type GiftInput = {
  isGift: boolean;
  giftMessage: string;
};

export type NormalizedGiftInput = {
  isGift: boolean;
  giftMessage: string | null;
};

export const giftInputSchema = z.object({
  isGift: z.boolean(),
  giftMessage: z
    .string()
    .trim()
    .max(200, INVALID_GIFT_MESSAGE),
});

export function normalizeGiftInput(input: GiftInput): NormalizedGiftInput {
  const gift = giftInputSchema.parse(input);

  return {
    isGift: gift.isGift,
    giftMessage: gift.isGift && gift.giftMessage ? gift.giftMessage : null,
  };
}
