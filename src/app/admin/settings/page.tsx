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
import { getShippingSettings } from "@/server/pricing";

export const metadata: Metadata = {
  title: "تنظیمات | پنل مدیریت",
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
        description="هزینه بستهندی هدیه، هزینه ارسال و آستانه ارسال رایگان را مدیریت کنید."
      />

      <Suspense fallback={<SettingsFallback />}>
        <SettingsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SettingsContent({
  searchParams,
}: AdminSettingsPageProps) {
  let formValues: SettingsValues;
  let successMessage: string | null = null;

  try {
    await requireAdmin();
    const [params, settings] = await Promise.all([
      searchParams,
      getShippingSettings(),
    ]);

    const status = typeof params.status === "string" ? params.status : "";
    successMessage =
      status === "updated" ? "تنظیمات با موفقیت ذخیره شد." : null;
    formValues = {
      giftFee: String(settings.giftFee),
      shippingCost: String(settings.shippingCost),
      freeShippingThreshold: String(settings.freeShippingThreshold),
    };
  } catch (error) {
    unstable_rethrow(error);

    return (
      <EmptyState
        title="بارگذاری تنظیمات ناموفق بود"
        description="ارتباط با سرور برقرار نشد. صفحه را دوباره بارگذاری کنید."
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
      <SettingsForm values={formValues} />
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
