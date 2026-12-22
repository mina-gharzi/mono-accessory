import { describe, expect, it } from "vitest";
import { DEFAULT_LOW_STOCK_THRESHOLD, getLowStockState } from "@/lib/stock";

describe("getLowStockState", () => {
  const threshold = DEFAULT_LOW_STOCK_THRESHOLD;

  it("marks zero stock as out of stock, not low", () => {
    expect(getLowStockState(0, threshold)).toEqual({
      stock: 0,
      isOutOfStock: true,
      isLow: false,
    });
  });

  it("marks stock 1 as low", () => {
    expect(getLowStockState(1, threshold)).toEqual({
      stock: 1,
      isOutOfStock: false,
      isLow: true,
    });
  });

  it("marks stock equal to the threshold as low", () => {
    expect(getLowStockState(threshold, threshold).isLow).toBe(true);
  });

  it("marks stock above the threshold as ok", () => {
    expect(getLowStockState(threshold + 1, threshold)).toEqual({
      stock: threshold + 1,
      isOutOfStock: false,
      isLow: false,
    });
  });

  it("disables the low state when the threshold is 0", () => {
    expect(getLowStockState(1, 0).isLow).toBe(false);
    expect(getLowStockState(threshold, 0).isLow).toBe(false);
    expect(getLowStockState(0, 0)).toEqual({
      stock: 0,
      isOutOfStock: true,
      isLow: false,
    });
  });
});
