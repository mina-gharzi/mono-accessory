import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DiscountForm } from "@/components/admin/discount-form";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { getDiscount } from "@/server/discounts";

export const metadata: Metadata = {
  title: "ویرایش کد تخفیف | پنل مدیریت",
  robots: {
    index: false,
    follow: false,
  },
};

type EditDiscountPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditDiscountPage({ params }: EditDiscountPageProps) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="ویرایش کد تخفیف"
        description="اطلاعات کد تخفیف را ویرایش کنید."
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/discounts">بازگشت به کدهای تخفیف</Link>
          </Button>
        }
      />

      <Suspense fallback={<DiscountEditFallback />}>
        <EditDiscountContent params={params} />
      </Suspense>
    </div>
  );
}

async function EditDiscountContent({
  params,
}: {
  params: EditDiscountPageProps["params"];
}) {
  const { id } = await params;

  let discount;

  try {
    discount = await getDiscount(id);
  } catch (error) {
    unstable_rethrow(error);

    return (
      <EmptyState
        title="بارگذاری کد تخفیف انجام نشد"
        description="ارتباط با سرور برقرار نشد. لطفا دوباره تلاش کنید."
        action={
          <Button asChild>
            <Link href={`/admin/discounts/${id}/edit`}>تلاش دوباره</Link>
          </Button>
        }
      />
    );
  }

  if (!discount) {
    notFound();
  }

  return <DiscountForm mode="edit" discount={discount} />;
}

function DiscountEditFallback() {
  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <p className="sr-only" role="status">
        در حال بارگذاری فرم ویرایش کد تخفیف
      </p>
      <div
        className="h-[520px] animate-pulse rounded-lg border border-border bg-muted/60 motion-reduce:animate-none"
        aria-hidden="true"
      />
    </div>
  );
}
