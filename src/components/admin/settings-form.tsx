"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import {
  updateSettingsAction,
  type SettingsFormState,
  type SettingsValues,
} from "@/app/admin/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "./form-field";
import { InlineMessage } from "./inline-message";
import { SubmitButton } from "./submit-button";

type SettingsFormProps = {
  values: SettingsValues;
};

export function SettingsForm({ values }: SettingsFormProps) {
  const giftFeeId = useId();
  const shippingCostId = useId();
  const freeShippingThresholdId = useId();

  const initialState: SettingsFormState = {
    status: "idle",
    message: null,
    fieldErrors: {},
    values,
  };
  const [state, formAction] = useActionState(
    updateSettingsAction,
    initialState
  );

  return (
    <form
      action={formAction}
      noValidate
      className="flex max-w-2xl flex-col gap-5 rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <InlineMessage tone="error" message={state.message} />

      <FormField
        id={giftFeeId}
        label="هزینه بستهندی هدیه (تومان)"
        error={state.fieldErrors.giftFee}
        hint="برای سفارش‌هایی که بستهندی هدیه دارند به مبلغ کل اضافه می‌شود. عدد ۰ به معنای رایگان است."
      >
        {(props) => (
          <Input
            {...props}
            name="giftFee"
            type="number"
            inputMode="numeric"
            dir="ltr"
            min={0}
            step={1}
            defaultValue={state.values.giftFee}
            required
          />
        )}
      </FormField>

      <FormField
        id={shippingCostId}
        label="هزینه ارسال (تومان)"
        error={state.fieldErrors.shippingCost}
        hint="مبلغ ارسال برای سفارش‌هایی که به آستانه ارسال رایگان نرسیده‌اند."
      >
        {(props) => (
          <Input
            {...props}
            name="shippingCost"
            type="number"
            inputMode="numeric"
            dir="ltr"
            min={0}
            step={1}
            defaultValue={state.values.shippingCost}
            required
          />
        )}
      </FormField>

      <FormField
        id={freeShippingThresholdId}
        label="آستانه ارسال رایگان (تومان)"
        error={state.fieldErrors.freeShippingThreshold}
        hint="مساوی یا بالاتر از این مبلغ، هزینه ارسال صفر می‌شود. هزینه بستهندی هدیه در این آستانه حساب نمی‌شود."
      >
        {(props) => (
          <Input
            {...props}
            name="freeShippingThreshold"
            type="number"
            inputMode="numeric"
            dir="ltr"
            min={0}
            step={1}
            defaultValue={state.values.freeShippingThreshold}
            required
          />
        )}
      </FormField>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-5">
        <SubmitButton>ذخیره تنظیمات</SubmitButton>
        <Button asChild variant="outline">
          <Link href="/admin/settings">لغو</Link>
        </Button>
      </div>
    </form>
  );
}
