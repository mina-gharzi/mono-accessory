export const DEFAULT_LOW_STOCK_THRESHOLD = 5;

export type LowStockState = {
  stock: number;
  isOutOfStock: boolean;
  isLow: boolean;
};

/** Shared stock state for product cards and the product detail purchase panel. */
export function getLowStockState(
  stock: number,
  threshold: number
): LowStockState {
  const safeStock = Number.isFinite(stock)
    ? Math.max(0, Math.trunc(stock))
    : 0;
  const safeThreshold = Number.isFinite(threshold)
    ? Math.max(0, Math.trunc(threshold))
    : 0;

  return {
    stock: safeStock,
    isOutOfStock: safeStock === 0,
    isLow: safeThreshold > 0 && safeStock >= 1 && safeStock <= safeThreshold,
  };
}
