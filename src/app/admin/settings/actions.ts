"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/server/auth/session";
import { prisma } from "@/server/db";
import { settingAmountSchema } from "@/server/pricing";

export type SettingsField =
  | "giftFee"
  | "shippingCost"
  | "freeShippingThreshold";

export type SettingsValues = Record<SettingsField, string>;

export type SettingsFormState = {
  status: "idle" | "error";
  message: string | null;
  fieldErrors: Partial<Record<SettingsField, string>>;
  values: SettingsValues;
};

const settingsSchema = z.object({
  giftFee: settingAmountSchema,
  shippingCost: settingAmountSchema,
  freeShippingThreshold: settingAmountSchema,
});

const INVALID_REQUEST = "لطفاً مبالغ را بررسی کنید.";

function readField(formData: FormData, key: SettingsField): string {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

function readValues(formData: FormData): SettingsValues {
  return {
    giftFee: readField(formData, "giftFee"),
    shippingCost: readField(formData, "shippingCost"),
    freeShippingThreshold: readField(formData, "freeShippingThreshold"),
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
        field === "freeShippingThreshold") &&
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
  const parsed = settingsSchema.safeParse(values);

  if (!parsed.success) {
    return {
      status: "error",
      message: INVALID_REQUEST,
      fieldErrors: toFieldErrors(parsed.error),
      values,
    };
  }

  for (const [key, amount] of Object.entries(parsed.data)) {
    const value = String(amount);

    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  revalidatePath("/admin/settings");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/faq");
  revalidatePath("/shipping-returns");

  redirect("/admin/settings?status=updated");
}
