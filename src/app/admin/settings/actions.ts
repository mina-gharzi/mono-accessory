"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/server/auth/session";
import { invalidateProductCache } from "@/server/cache-tags";
import { prisma } from "@/server/db";
import {
  PROMO_BANNER_SETTING_KEYS,
  promoBannerSettingsSchema,
  settingAmountSchema,
} from "@/server/pricing";

export type SettingsField =
  | "giftFee"
  | "shippingCost"
  | "freeShippingThreshold"
  | "lowStockThreshold"
  | "promoBannerEnabled"
  | "promoBannerText"
  | "promoBannerCode"
  | "promoBannerEndsAt";

export type SettingsValues = Record<SettingsField, string>;

export type SettingsFormState = {
  status: "idle" | "error";
  message: string | null;
  fieldErrors: Partial<Record<SettingsField, string>>;
  values: SettingsValues;
};

const INVALID_REQUEST = "درخواست نامعتبر است.";

const shippingSettingsSchema = z.object({
  giftFee: settingAmountSchema,
  shippingCost: settingAmountSchema,
  freeShippingThreshold: settingAmountSchema,
  lowStockThreshold: settingAmountSchema,
});

function readField(formData: FormData, key: SettingsField): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readValues(formData: FormData): SettingsValues {
  return {
    giftFee: readField(formData, "giftFee"),
    shippingCost: readField(formData, "shippingCost"),
    freeShippingThreshold: readField(formData, "freeShippingThreshold"),
    lowStockThreshold: readField(formData, "lowStockThreshold"),
    promoBannerEnabled: readField(formData, "promoBannerEnabled"),
    promoBannerText: readField(formData, "promoBannerText"),
    promoBannerCode: readField(formData, "promoBannerCode"),
    promoBannerEndsAt: readField(formData, "promoBannerEndsAt"),
  };
}

function toFieldErrors(
  error: z.ZodError
): Partial<Record<SettingsField, string>> {
  const fieldErrors: Partial<Record<SettingsField, string>> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      (field === "giftFee" ||
        field === "shippingCost" ||
        field === "freeShippingThreshold" ||
        field === "lowStockThreshold" ||
        field === "promoBannerEnabled" ||
        field === "promoBannerText" ||
        field === "promoBannerCode" ||
        field === "promoBannerEndsAt") &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return fieldErrors;
}

export async function updateSettingsAction(
  _previousState: SettingsFormState,
  formData: FormData
): Promise<SettingsFormState> {
  await requireAdmin();

  const values = readValues(formData);
  const parsedShipping = shippingSettingsSchema.safeParse(values);
  const parsedPromo = promoBannerSettingsSchema.safeParse({
    promoBannerEnabled: values.promoBannerEnabled,
    promoBannerText: values.promoBannerText,
    promoBannerCode: values.promoBannerCode,
    promoBannerEndsAt: values.promoBannerEndsAt,
  });

  if (!parsedShipping.success || !parsedPromo.success) {
    const fieldErrors: Partial<Record<SettingsField, string>> = {};
    if (!parsedShipping.success) Object.assign(fieldErrors, toFieldErrors(parsedShipping.error));
    if (!parsedPromo.success) Object.assign(fieldErrors, toFieldErrors(parsedPromo.error));
    return {
      status: "error",
      message: INVALID_REQUEST,
      fieldErrors,
      values,
    };
  }

  const parsed = {
    data: {
      ...parsedShipping.data,
      ...parsedPromo.data,
    },
  };

  if (parsed.data.promoBannerEnabled && parsed.data.promoBannerCode) {
    const discount = await prisma.discount.findUnique({
      where: { code: parsed.data.promoBannerCode },
      select: { isActive: true },
    });

    if (!discount) {
      return {
        status: "error",
        message: INVALID_REQUEST,
        fieldErrors: {
          promoBannerCode: "کد تخفیف انتخاب‌شده پیدا نشد.",
        },
        values,
      };
    }

    if (!discount.isActive) {
      return {
        status: "error",
        message: INVALID_REQUEST,
        fieldErrors: {
          promoBannerCode: "کد تخفیف انتخاب‌شده فعال نیست.",
        },
        values,
      };
    }
  }

  const entries: Array<[string, string]> = [
    ["giftFee", String(parsed.data.giftFee)],
    ["shippingCost", String(parsed.data.shippingCost)],
    ["freeShippingThreshold", String(parsed.data.freeShippingThreshold)],
    ["lowStockThreshold", String(parsed.data.lowStockThreshold)],
    ["promoBannerEnabled", parsed.data.promoBannerEnabled ? "true" : "false"],
    ["promoBannerText", parsed.data.promoBannerText],
    ["promoBannerCode", parsed.data.promoBannerCode],
    ["promoBannerEndsAt", parsed.data.promoBannerEndsAt],
  ];

  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  // Keep revalidation aligned with settings that affect storefront surfaces.
  void PROMO_BANNER_SETTING_KEYS;
  invalidateProductCache();
  revalidatePath("/admin/settings");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/faq");
  revalidatePath("/shipping-returns");
  revalidatePath("/", "layout");
  revalidatePath("/");

  redirect("/admin/settings?status=updated");
}
