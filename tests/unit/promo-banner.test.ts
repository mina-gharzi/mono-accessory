import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/server/auth/session", () => ({
  requireAdmin: vi.fn(),
}));

vi.mock("@/server/db", () => ({
  prisma: {
    setting: { findMany: vi.fn() },
    discount: { findUnique: vi.fn() },
  },
}));

import {
  getPromoBannerVisibilityReason,
  isPromoBannerVisible,
  promoBannerSettingsSchema,
  resolvePromoBannerSettings,
  type PromoBannerSettings,
} from "@/server/pricing";

const baseSettings: PromoBannerSettings = {
  enabled: true,
  text: "تخفیف ویژه",
  code: "SUMMER20",
  endsAt: "",
};

const usableDiscount = {
  isActive: true,
  expiresAt: null,
  usageLimit: null,
  usedCount: 0,
};

const now = new Date("2026-06-01T12:00:00+03:30");

describe("isPromoBannerVisible", () => {
  it("returns false when disabled", () => {
    expect(
      isPromoBannerVisible({
        settings: { ...baseSettings, enabled: false },
        discount: usableDiscount,
        now,
      })
    ).toBe(false);
  });

  it("returns false when promo end date has passed", () => {
    expect(
      isPromoBannerVisible({
        settings: { ...baseSettings, endsAt: "2026-05-31" },
        discount: usableDiscount,
        now,
      })
    ).toBe(false);
  });

  it("returns false when discount code is inactive", () => {
    expect(
      isPromoBannerVisible({
        settings: baseSettings,
        discount: { ...usableDiscount, isActive: false },
        now,
      })
    ).toBe(false);
  });

  it("returns false when discount code is exhausted", () => {
    expect(
      isPromoBannerVisible({
        settings: baseSettings,
        discount: { ...usableDiscount, usageLimit: 5, usedCount: 5 },
        now,
      })
    ).toBe(false);
  });

  it("returns true for a valid active promo", () => {
    expect(
      isPromoBannerVisible({
        settings: { ...baseSettings, endsAt: "2026-06-10" },
        discount: {
          ...usableDiscount,
          expiresAt: new Date("2026-06-20T23:59:59+03:30"),
          usageLimit: 10,
          usedCount: 3,
        },
        now,
      })
    ).toBe(true);
  });

  it("treats endsAt as end of day in Asia/Tehran", () => {
    const beforeEndOfDay = new Date("2026-06-10T20:00:00+03:30");

    expect(
      isPromoBannerVisible({
        settings: { ...baseSettings, endsAt: "2026-06-10" },
        discount: usableDiscount,
        now: beforeEndOfDay,
      })
    ).toBe(true);

    const afterEndOfDay = new Date("2026-06-10T23:59:59.999+03:30");
    expect(
      isPromoBannerVisible({
        settings: { ...baseSettings, endsAt: "2026-06-10" },
        discount: usableDiscount,
        now: new Date(afterEndOfDay.getTime() + 1),
      })
    ).toBe(false);
  });

  it("returns false when discount has expired", () => {
    expect(
      isPromoBannerVisible({
        settings: baseSettings,
        discount: {
          ...usableDiscount,
          expiresAt: new Date("2026-05-01T00:00:00+03:30"),
        },
        now,
      })
    ).toBe(false);
  });

  it("returns false when discount is missing", () => {
    expect(
      isPromoBannerVisible({
        settings: baseSettings,
        discount: null,
        now,
      })
    ).toBe(false);
  });
});

describe("getPromoBannerVisibilityReason", () => {
  it("reports inactive and missing discount reasons", () => {
    expect(
      getPromoBannerVisibilityReason({
        settings: { ...baseSettings, enabled: false },
        discount: usableDiscount,
        now,
      })
    ).toBe("disabled");

    expect(
      getPromoBannerVisibilityReason({
        settings: baseSettings,
        discount: null,
        now,
      })
    ).toBe("code-not-found");

    expect(
      getPromoBannerVisibilityReason({
        settings: baseSettings,
        discount: { ...usableDiscount, isActive: false },
        now,
      })
    ).toBe("code-inactive");
  });
});

describe("resolvePromoBannerSettings", () => {
  it("normalizes code case and whitespace", () => {
    const settings = resolvePromoBannerSettings([
      { key: "promoBannerEnabled", value: "true" },
      { key: "promoBannerText", value: "  تخفیف  " },
      { key: "promoBannerCode", value: "  summer20  " },
      { key: "promoBannerEndsAt", value: "2026-06-10" },
    ]);

    expect(settings).toEqual({
      enabled: true,
      text: "تخفیف",
      code: "SUMMER20",
      endsAt: "2026-06-10",
    });
  });
});

describe("promoBannerSettingsSchema", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("accepts a disabled promo without required promo fields", () => {
    const parsed = promoBannerSettingsSchema.safeParse({
      promoBannerEnabled: "false",
      promoBannerText: "",
      promoBannerCode: "",
      promoBannerEndsAt: "",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.promoBannerEnabled).toBe(false);
    }
  });

  it("requires text and code when enabled", () => {
    const parsed = promoBannerSettingsSchema.safeParse({
      promoBannerEnabled: "true",
      promoBannerText: "",
      promoBannerCode: "",
      promoBannerEndsAt: "",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const paths = parsed.error.issues.map((issue) => issue.path[0]);
      expect(paths).toContain("promoBannerText");
      expect(paths).toContain("promoBannerCode");
    }
  });

  it("rejects a past end date when enabled", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T12:00:00+03:30"));

    const parsed = promoBannerSettingsSchema.safeParse({
      promoBannerEnabled: "true",
      promoBannerText: "تخفیف",
      promoBannerCode: "OFF10",
      promoBannerEndsAt: "2026-05-20",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.path).toEqual(["promoBannerEndsAt"]);
    }
  });
});
