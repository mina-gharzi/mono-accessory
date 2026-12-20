import { describe, expect, it } from "vitest";
import {
  calculateTotals,
  DEFAULT_FREE_SHIPPING_THRESHOLD,
  DEFAULT_GIFT_FEE,
  DEFAULT_SHIPPING_COST,
  resolveShippingSettings,
} from "@/server/pricing";

const settings = {
  shippingCost: DEFAULT_SHIPPING_COST,
  freeShippingThreshold: DEFAULT_FREE_SHIPPING_THRESHOLD,
  giftFee: DEFAULT_GIFT_FEE,
};

const giftSettings = { ...settings, giftFee: 30_000 };

describe("calculateTotals", () => {
  it("adds shipping below the free-shipping threshold", () => {
    expect(calculateTotals({ subtotal: 1_000_000, ...settings })).toEqual({
      subtotal: 1_000_000,
      discountAmount: 0,
      shippingCost: 60_000,
      giftFee: 0,
      total: 1_060_000,
      amountToFreeShipping: 500_000,
    });
  });

  it("drops shipping exactly at the threshold", () => {
    expect(
      calculateTotals({
        subtotal: DEFAULT_FREE_SHIPPING_THRESHOLD,
        ...settings,
      })
    ).toEqual({
      subtotal: 1_500_000,
      discountAmount: 0,
      shippingCost: 0,
      giftFee: 0,
      total: 1_500_000,
      amountToFreeShipping: 0,
    });
  });

  it("drops shipping above the threshold", () => {
    expect(calculateTotals({ subtotal: 2_000_000, ...settings })).toEqual({
      subtotal: 2_000_000,
      discountAmount: 0,
      shippingCost: 0,
      giftFee: 0,
      total: 2_000_000,
      amountToFreeShipping: 0,
    });
  });

  it("never charges shipping for an empty cart", () => {
    expect(calculateTotals({ subtotal: 0, ...settings })).toEqual({
      subtotal: 0,
      discountAmount: 0,
      shippingCost: 0,
      giftFee: 0,
      total: 0,
      amountToFreeShipping: DEFAULT_FREE_SHIPPING_THRESHOLD,
    });
  });

  it("clamps negative and fractional amounts", () => {
    expect(
      calculateTotals({
        subtotal: -500.7,
        shippingCost: -1,
        freeShippingThreshold: 1000,
        giftFee: -10,
        isGift: true,
      })
    ).toEqual({
      subtotal: 0,
      discountAmount: 0,
      shippingCost: 0,
      giftFee: 0,
      total: 0,
      amountToFreeShipping: 1000,
    });
  });

  it("returns zero amountToFreeShipping once the threshold is passed", () => {
    expect(
      calculateTotals({ subtotal: 1_200_000, ...settings }).amountToFreeShipping
    ).toBe(300_000);
    expect(
      calculateTotals({ subtotal: 1_600_000, ...settings }).amountToFreeShipping
    ).toBe(0);
  });
});

describe("calculateTotals with a gift fee", () => {
  it("adds the fee only when wrapping is requested", () => {
    expect(calculateTotals({ subtotal: 1_000_000, ...giftSettings })).toEqual({
      subtotal: 1_000_000,
      discountAmount: 0,
      shippingCost: 60_000,
      giftFee: 0,
      total: 1_060_000,
      amountToFreeShipping: 500_000,
    });

    expect(
      calculateTotals({
        subtotal: 1_000_000,
        ...giftSettings,
        isGift: true,
      })
    ).toEqual({
      subtotal: 1_000_000,
      discountAmount: 0,
      shippingCost: 60_000,
      giftFee: 30_000,
      total: 1_090_000,
      amountToFreeShipping: 500_000,
    });
  });

  it("treats a zero gift fee as free", () => {
    expect(
      calculateTotals({ subtotal: 1_000_000, ...settings, isGift: true })
    ).toEqual({
      subtotal: 1_000_000,
      discountAmount: 0,
      shippingCost: 60_000,
      giftFee: 0,
      total: 1_060_000,
      amountToFreeShipping: 500_000,
    });
  });

  it("adds the fee after the discount", () => {
    expect(
      calculateTotals({
        subtotal: 1_000_000,
        discountAmount: 100_000,
        ...giftSettings,
        isGift: true,
      })
    ).toEqual({
      subtotal: 1_000_000,
      discountAmount: 100_000,
      shippingCost: 60_000,
      giftFee: 30_000,
      total: 990_000,
      amountToFreeShipping: 600_000,
    });
  });

  it("does not change the free-shipping result", () => {
    const base = calculateTotals({
      subtotal: DEFAULT_FREE_SHIPPING_THRESHOLD,
      discountAmount: 100_000,
      ...giftSettings,
    });
    const gift = calculateTotals({
      subtotal: DEFAULT_FREE_SHIPPING_THRESHOLD,
      discountAmount: 100_000,
      ...giftSettings,
      isGift: true,
    });

    expect(gift.shippingCost).toBe(base.shippingCost);
    expect(gift.amountToFreeShipping).toBe(base.amountToFreeShipping);
    expect(gift.total).toBe(base.total + gift.giftFee);
  });
});

describe("calculateTotals with a discount", () => {
  it("subtracts the discount before adding shipping", () => {
    expect(
      calculateTotals({ subtotal: 1_000_000, discountAmount: 100_000, ...settings })
    ).toEqual({
      subtotal: 1_000_000,
      discountAmount: 100_000,
      shippingCost: 60_000,
      giftFee: 0,
      total: 960_000,
      amountToFreeShipping: 600_000,
    });
  });

  it("evaluates free shipping on the discounted subtotal", () => {
    expect(
      calculateTotals({
        subtotal: DEFAULT_FREE_SHIPPING_THRESHOLD,
        discountAmount: 100_000,
        ...settings,
      })
    ).toEqual({
      subtotal: 1_500_000,
      discountAmount: 100_000,
      shippingCost: 60_000,
      giftFee: 0,
      total: 1_460_000,
      amountToFreeShipping: 100_000,
    });
  });

  it("never lets the discount exceed the subtotal", () => {
    expect(
      calculateTotals({ subtotal: 100_000, discountAmount: 500_000, ...settings })
    ).toEqual({
      subtotal: 100_000,
      discountAmount: 100_000,
      shippingCost: 0,
      giftFee: 0,
      total: 0,
      amountToFreeShipping: DEFAULT_FREE_SHIPPING_THRESHOLD,
    });
  });
});

describe("resolveShippingSettings", () => {
  it("uses the stored values", () => {
    expect(
      resolveShippingSettings([
        { key: "shippingCost", value: "45000" },
        { key: "freeShippingThreshold", value: "900000" },
        { key: "giftFee", value: "30000" },
      ])
    ).toEqual({
      shippingCost: 45_000,
      freeShippingThreshold: 900_000,
      giftFee: 30_000,
    });
  });

  it("falls back to defaults for missing or invalid values", () => {
    expect(
      resolveShippingSettings([
        { key: "shippingCost", value: "not-a-number" },
        { key: "freeShippingThreshold", value: "-10" },
        { key: "giftFee", value: "invalid" },
      ])
    ).toEqual({
      shippingCost: DEFAULT_SHIPPING_COST,
      freeShippingThreshold: DEFAULT_FREE_SHIPPING_THRESHOLD,
      giftFee: DEFAULT_GIFT_FEE,
    });
  });
});
