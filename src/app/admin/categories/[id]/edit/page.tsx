import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryForm } from "@/components/admin/category-form";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { getCategory } from "@/server/categories";

export const metadata: Metadata = {
  title: "ویرایش دسته‌بندی | پنل مدیریت",
  robots: {
    index: false,
    follow: false,
  },
};

export default function EditCategoryPage({
  params,
}: PageProps<"/admin/categories/[id]/edit">) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="ویرایش دسته‌بندی"
        description="اطلاعات دسته‌بندی را ویرایش کنید."
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/categories">بازگشت به دسته‌بندی‌ها</Link>
          </Button>
        }
      />

      <Suspense fallback={<CategoryEditFallback />}>
        <EditCategoryContent params={params} />
      </Suspense>
    </div>
  );
}

async function EditCategoryContent({
  params,
}: {
  params: PageProps<"/admin/categories/[id]/edit">["params"];
}) {
  const { id } = await params;

  let category;

  try {
    category = await getCategory(id);
  } catch (error) {
    unstable_rethrow(error);

    return (
      <EmptyState
        title="بارگذاری دسته‌بندی انجام نشد"
        description="ارتباط با سرور برقرار نشد. لطفا دوباره تلاش کنید."
        action={
          <Button asChild>
            <Link href={`/admin/categories/${id}/edit`}>تلاش دوباره</Link>
          </Button>
        }
      />
    );
  }

  if (!category) {
    notFound();
  }

  return <CategoryForm mode="edit" category={category} />;
}

function CategoryEditFallback() {
  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <p className="sr-only" role="status">
        در حال بارگذاری فرم ویرایش دسته‌بندی
      </p>
      <div
        className="h-[420px] animate-pulse rounded-lg border border-border bg-muted/60 motion-reduce:animate-none"
        aria-hidden="true"
      />
    </div>
  );
}
