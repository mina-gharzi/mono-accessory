import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import type { SettingsValues } from "@/app/admin/settings/actions";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { InlineMessage } from "@/components/admin/inline-message";
import { SettingsForm } from "@/components/admin/settings-form";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { requireAdmin } from "@/server/auth/session";
import { prisma } from "@/server/db";
import {
  getLowStockThreshold,
  getPromoBannerDisplayStatus,
  getShippingSettings,
} from "@/server/pricing";

export const metadata: Metadata = {
  title: "تنظیمات | پنل مونو",
  robots: {
    index: false,
    follow: false,
  },
};

type AdminSettingsPageProps = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export default function AdminSettingsPage({
  searchParams,
}: AdminSettingsPageProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="تنظیمات"
        description="مقادیر هزینه بسته‌بندی هدیه، هزینه ارسال، آستانه ارسال رایگان و آستانه هشدار کم‌موجودی فروشگاه."
      />

      <Suspense fallback={<SettingsFallback />}>
        <SettingsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function promoWarningMessage(reason: string): string | null {
  switch (reason) {
    case "disabled":
      return null;
    case "missing-text":
      return "این بنر فعلا نمایش داده نمی‌شود: متن بنر خالی است.";
    case "missing-code":
      return "این بنر فعلا نمایش داده نمی‌شود: کد تخفیف انتخاب نشده است.";
    case "invalid-ends-at":
      return "این بنر فعلا نمایش داده نمی‌شود: تاریخ پایان نامعتبر است.";
    case "expired":
      return "این بنر فعلا نمایش داده نمی‌شود: تاریخ پایان بنر گذشته است.";
    case "code-not-found":
      return "این بنر فعلا نمایش داده نمی‌شود: کد تخفیف پیدا نشد.";
    case "code-inactive":
      return "این بنر فعلا نمایش داده نمی‌شود: کد تخفیف غیرفعال است.";
    case "discount-expired":
      return "این بنر فعلا نمایش داده نمی‌شود: تاریخ انقضای کد تخفیف گذشته است.";
    case "usage-exhausted":
      return "این بنر فعلا نمایش داده نمی‌شود: سقف استفاده کد تخفیف پر شده است.";
    case "visible":
      return null;
    default:
      return "این بنر فعلا نمایش داده نمی‌شود.";
  }
}

async function SettingsContent({
  searchParams,
}: AdminSettingsPageProps) {
  let formValues: SettingsValues;
  let successMessage: string | null = null;
  let discountCodes: string[] = [];
  let promoWarning: string | null = null;

  try {
    await requireAdmin();
    const [params, settings, lowStockThreshold, promoStatus, discounts] =
      await Promise.all([
        searchParams,
        getShippingSettings(),
        getLowStockThreshold(),
        getPromoBannerDisplayStatus(new Date()),
        prisma.discount.findMany({
          orderBy: [{ isActive: "desc" }, { code: "asc" }],
          select: { code: true, isActive: true },
        }),
      ]);

    const status = typeof params.status === "string" ? params.status : "";
    successMessage =
      status === "updated" ? "تنظیمات با موفقیت ذخیره شد." : null;
    const promo = promoStatus.settings;
    discountCodes = discounts
      .filter((d) => d.isActive)
      .map((d) => d.code);
    // Keep currently selected code available even if inactive, so admin can see it.
    if (promo.code && !discountCodes.includes(promo.code)) {
      discountCodes = [promo.code, ...discountCodes];
    }
    promoWarning = promoWarningMessage(promoStatus.reason);

    formValues = {
      giftFee: String(settings.giftFee),
      shippingCost: String(settings.shippingCost),
      freeShippingThreshold: String(settings.freeShippingThreshold),
      lowStockThreshold: String(lowStockThreshold),
      promoBannerEnabled: promo.enabled ? "true" : "false",
      promoBannerText: promo.text,
      promoBannerCode: promo.code,
      promoBannerEndsAt: promo.endsAt,
    };
  } catch (error) {
    unstable_rethrow(error);

    return (
      <EmptyState
        title="بارگذاری تنظیمات انجام نشد"
        description="ارتباط با سرور برقرار نشد. لطفا دوباره تلاش کنید."
        action={
          <Button asChild>
            <Link href="/admin/settings">تلاش دوباره</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <InlineMessage tone="success" message={successMessage} />
      <SettingsForm
        values={formValues}
        discountCodes={discountCodes}
        promoWarning={promoWarning}
      />
    </div>
  );
}

function SettingsFallback() {
  return (
    <div className="flex flex-col gap-4">
      <p className="sr-only" role="status">
        در حال بارگذاری تنظیمات
      </p>
      <div
        className="h-72 animate-pulse rounded-lg border border-border bg-muted/60 motion-reduce:animate-none"
        aria-hidden="true"
      />
    </div>
  );
}
