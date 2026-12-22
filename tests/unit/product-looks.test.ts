import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  revalidatePath: vi.fn(),
  updateTag: vi.fn(),
}));

vi.mock("@/server/auth/session", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("@/server/db", () => ({
  prisma: {},
}));

import {
  getAddableVariantId,
  selectCartUpsells,
  validateProductLookIds,
  type CartUpsellCandidate,
} from "@/server/product-looks";

function candidate(
  id: string,
  overrides: Partial<CartUpsellCandidate> = {}
): CartUpsellCandidate {
  return { id, isActive: true, inStock: true, ...overrides };
}

const existingIds = new Set(["a", "b", "c", "d", "e", "owner"]);

describe("validateProductLookIds", () => {
  it("accepts up to four existing products in order", () => {
    expect(
      validateProductLookIds("owner", ["c", "a", "d"], existingIds)
    ).toEqual({ ok: true, lookProductIds: ["c", "a", "d"] });
  });

  it("rejects more than four products", () => {
    const result = validateProductLookIds(
      "owner",
      ["a", "b", "c", "d", "e"],
      existingIds
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("۴");
  });

  it("rejects the product itself", () => {
    const result = validateProductLookIds("owner", ["a", "owner"], existingIds);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("خودش");
  });

  it("rejects duplicate product ids", () => {
    const result = validateProductLookIds("owner", ["a", "a"], existingIds);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("تکرار");
  });

  it("rejects ids that do not exist", () => {
    const result = validateProductLookIds(
      "owner",
      ["a", "missing"],
      existingIds
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("پیدا نشد");
  });

  it("rejects malformed input", () => {
    expect(validateProductLookIds("owner", "a", existingIds).ok).toBe(false);
    expect(validateProductLookIds("", ["a"], existingIds).ok).toBe(false);
  });
});

describe("getAddableVariantId", () => {
  it("returns the only in-stock variant", () => {
    expect(getAddableVariantId([{ id: "v1", stock: 3 }])).toBe("v1");
  });

  it("returns null without stock", () => {
    expect(getAddableVariantId([{ id: "v1", stock: 0 }])).toBeNull();
  });

  it("returns null when a choice is needed", () => {
    expect(
      getAddableVariantId([
        { id: "v1", stock: 3 },
        { id: "v2", stock: 0 },
      ])
    ).toBeNull();
  });

  it("returns null for products without variants", () => {
    expect(getAddableVariantId([])).toBeNull();
  });
});

describe("selectCartUpsells", () => {
  it("excludes cart products, hidden and out-of-stock items", () => {
    const groups = [
      [
        candidate("in-cart"),
        candidate("hidden", { isActive: false }),
        candidate("out-of-stock", { inStock: false }),
        candidate("keep"),
      ],
    ];

    expect(selectCartUpsells(groups, ["in-cart"]).map((item) => item.id)).toEqual(
      ["keep"]
    );
  });

  it("de-duplicates and preserves first-appearance order", () => {
    const groups = [
      [candidate("a"), candidate("b")],
      [candidate("b"), candidate("c")],
      [candidate("a"), candidate("d")],
    ];

    expect(selectCartUpsells(groups, []).map((item) => item.id)).toEqual([
      "a",
      "b",
      "c",
      "d",
    ]);
  });

  it("returns at most four suggestions and uses at most three sources", () => {
    const groups = [
      [candidate("a1"), candidate("a2")],
      [candidate("b1"), candidate("b2")],
      [candidate("c1"), candidate("c2")],
      [candidate("d1"), candidate("d2")],
    ];

    expect(selectCartUpsells(groups, []).map((item) => item.id)).toEqual([
      "a1",
      "a2",
      "b1",
      "b2",
    ]);
  });

  it("returns an empty list when there are no suggestions", () => {
    expect(selectCartUpsells([], ["a"])).toEqual([]);
    expect(selectCartUpsells([[candidate("a")]], ["a"])).toEqual([]);
  });
});
