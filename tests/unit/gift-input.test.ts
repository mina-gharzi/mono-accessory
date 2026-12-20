import { describe, expect, it } from "vitest";
import { giftInputSchema, normalizeGiftInput } from "@/server/gift";

describe("giftInputSchema", () => {
  it("trims the gift message", () => {
    const result = giftInputSchema.safeParse({
      isGift: true,
      giftMessage: "  متن هدیه  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.giftMessage).toBe("متن هدیه");
    }
  });

  it("rejects messages longer than 200 characters", () => {
    const result = giftInputSchema.safeParse({
      isGift: true,
      giftMessage: "a".repeat(201),
    });

    expect(result.success).toBe(false);
  });
});

describe("normalizeGiftInput", () => {
  it("keeps a trimmed message for gift orders", () => {
    expect(
      normalizeGiftInput({ isGift: true, giftMessage: "  متن هدیه  " })
    ).toEqual({ isGift: true, giftMessage: "متن هدیه" });
  });

  it("drops the message when wrapping is not selected", () => {
    expect(
      normalizeGiftInput({ isGift: false, giftMessage: "متن هدیه" })
    ).toEqual({ isGift: false, giftMessage: null });
  });

  it("uses null for an empty gift message", () => {
    expect(normalizeGiftInput({ isGift: true, giftMessage: "   " })).toEqual({
      isGift: true,
      giftMessage: null,
    });
  });
});
