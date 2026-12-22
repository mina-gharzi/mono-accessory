"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import {
  updateSettingsAction,
  type SettingsFormState,
  type SettingsValues,
} from "@/app/admin/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "./form-field";
import { InlineMessage } from "./inline-message";
import { SubmitButton } from "./submit-button";

type SettingsFormProps = {
  values: SettingsValues;
  discountCodes: string[];
  promoWarning?: string | null;
};

export function SettingsForm({ values, discountCodes, promoWarning = null }: SettingsFormProps) {
  const giftFeeId = useId();
  const shippingCostId = useId();
  const freeShippingThresholdId = useId();
  const lowStockThresholdId = useId();
  const promoEnabledId = useId();
  const promoTextId = useId();
  const promoCodeId = useId();
  const promoEndsAtId = useId();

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
  const [promoEnabled, setPromoEnabled] = useState(
    state.values.promoBannerEnabled === "true"
  );
  const [promoCode, setPromoCode] = useState(state.values.promoBannerCode);

  const codeOptions =
    promoCode && !discountCodes.includes(promoCode)
      ? [promoCode, ...discountCodes]
      : discountCodes;

  return (
    <form
      action={formAction}
      noValidate
      className="flex max-w-2xl flex-col gap-5 rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <InlineMessage tone="error" message={state.message} />

      <FormField
        id={giftFeeId}
        label="هزینه بسته‌بندی هدیه (تومان)"
        error={state.fieldErrors.giftFee}
        hint="این هزینه وقتی سفارش هدیه باشد به مبلغ کل اضافه می‌شود. صفر یعنی رایگان."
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
        hint="مبلغ ارسال برای سفارش‌هایی که زیر آستانه ارسال رایگان هستند."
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
        hint="مجموع یک سبد از این مبلغ بالاتر هزینه ارسال صفر می‌شود. هزینه بسته‌بندی هدیه در این آستانه حساب نمی‌شود."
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

      <FormField
        id={lowStockThresholdId}
        label="آستانه هشدار کم‌موجودی"
        error={state.fieldErrors.lowStockThreshold}
        hint="وقتی موجودی کالا بین ۱ تا این عدد باشد، برچسب کم‌موجودی نمایش داده می‌شود. عدد ۰ این هشدار را غیرفعال می‌کند."
      >
        {(props) => (
          <Input
            {...props}
            name="lowStockThreshold"
            type="number"
            inputMode="numeric"
            dir="ltr"
            min={0}
            step={1}
            defaultValue={state.values.lowStockThreshold}
            required
          />
        )}
      </FormField>

      <div className="flex flex-col gap-5 border-t border-border pt-5">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-base font-bold text-dark">بنر کد تخفیف</h2>
          <p className="text-xs leading-6 text-muted-foreground">
            پیام کوتاه تبلیغاتی بالای سایت و در صفحه اصلی. فقط وقتی نمایش داده می‌شود که کد تخفیف معتبر و فعال باشد.
          </p>
          {promoWarning ? (
            <p className="rounded-md border border-amber-500/30 bg-amber-50 px-3 py-2 text-xs leading-6 text-amber-900">
              {promoWarning}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <input
              id={promoEnabledId}
              name="promoBannerEnabled"
              type="checkbox"
              value="true"
              checked={promoEnabled}
              onChange={(event) => setPromoEnabled(event.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            <label htmlFor={promoEnabledId} className="text-sm font-medium text-dark">
              نمایش بنر فعال باشد
            </label>
          </div>
          {state.fieldErrors.promoBannerEnabled ? (
            <p className="text-xs leading-5 text-destructive">
              {state.fieldErrors.promoBannerEnabled}
            </p>
          ) : null}
        </div>

        <FormField
          id={promoTextId}
          label="متن بنر"
          error={state.fieldErrors.promoBannerText}
          hint="حداکثر ۸۰ نویسه. متن کوتاه و واضح بنویسید."
        >
          {(props) => (
            <Input
              {...props}
              name="promoBannerText"
              maxLength={80}
              defaultValue={state.values.promoBannerText}
              placeholder="مثلا: تخفیف ویژه این هفته"
            />
          )}
        </FormField>

        <FormField
          id={promoCodeId}
          label="کد تخفیف"
          error={state.fieldErrors.promoBannerCode}
          hint="یکی از کدهای تخفیف موجود را انتخاب کنید."
        >
          {(props) => (
            <>
              <Select value={promoCode || "__none__"} onValueChange={(v) => setPromoCode(v === "__none__" ? "" : v)}>
                <SelectTrigger
                  {...props}
                  className="h-11 w-full rounded-md border-input bg-card"
                >
                  <SelectValue placeholder="انتخاب کد تخفیف" />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="__none__">بدون کد</SelectItem>
                  {codeOptions.map((code) => (
                    <SelectItem key={code} value={code}>
                      <span dir="ltr">{code}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input type="hidden" name="promoBannerCode" value={promoCode} />
            </>
          )}
        </FormField>

        <FormField
          id={promoEndsAtId}
          label="تاریخ پایان نمایش (اختیاری)"
          error={state.fieldErrors.promoBannerEndsAt}
          hint="اگر خالی باشد، تا زمانی که بنر فعال و کد معتبر است نمایش داده می‌شود."
        >
          {(props) => (
            <Input
              {...props}
              name="promoBannerEndsAt"
              type="date"
              dir="ltr"
              defaultValue={state.values.promoBannerEndsAt}
            />
          )}
        </FormField>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-5">
        <SubmitButton>ذخیره تنظیمات</SubmitButton>
        <Button asChild variant="outline">
          <Link href="/admin/settings">انصراف</Link>
        </Button>
      </div>
    </form>
  );
}
