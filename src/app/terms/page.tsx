import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Container } from "@/components/container";
import { Reveal } from "@/components/motion/reveal";
import { formatNumber, formatPrice } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { getShippingSettings } from "@/server/pricing";

export const metadata: Metadata = {
  title: "قوانین و مقررات | مونو اکسسوری",
  description:
    "قوانین خرید از مونو اکسسوری؛ ثبت سفارش، پرداخت، ارسال، بازگشت کالا، حریم خصوصی و مسئولیت‌ها.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: siteConfig.name,
    title: "قوانین و مقررات | مونو اکسسوری",
    description:
      "قوانین خرید از مونو اکسسوری؛ ثبت سفارش، پرداخت، ارسال، بازگشت کالا، حریم خصوصی و مسئولیت‌ها.",
    url: "/terms",
  },
};

function TermsSkeleton() {
  return (
    <div className="flex max-w-3xl flex-col gap-8" aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="flex flex-col gap-3">
          <div className="h-7 w-48 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
          <div className="h-20 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

async function TermsContent() {
  await connection();
  const { shippingCost, freeShippingThreshold, giftFee } =
    await getShippingSettings();

  const sections = [
    {
      id: "general",
      title: "کلیات",
      body: [
        "استفاده از فروشگاه مونو اکسسوری و ثبت سفارش به معنای پذیرش این قوانین است. اگر با بخشی از آن موافق نیستید، پیش از ثبت سفارش با ما در ارتباط باشید.",
        "این قوانین دربارهٔ خریدهای آنلاین از این فروشگاه است و در صورت نیاز به‌روزرسانی می‌شود. نسخهٔ معتبر همیشه همین صفحه است.",
      ],
    },
    {
      id: "orders",
      title: "ثبت و لغو سفارش",
      body: [
        "سفارش پس از تکمیل مراحل خرید ثبت می‌شود. مسئولیت درستی نام، شمارهٔ تماس، نشانی و کد پستی با خریدار است؛ اطلاعات ناقص یا نادرست می‌تواند ارسال را با تأخیر یا لغو روبه‌رو کند.",
        "تا وقتی سفارش در وضعیت «در انتظار پرداخت» است، می‌توانید آن را از صفحهٔ سفارش‌ها لغو کنید. با لغو، موجودی کالاها دوباره به انبار برمی‌گردد. پس از تأیید پرداخت، لغو از حساب کاربری ممکن نیست و برای بررسی با ما تماس بگیرید.",
        "اگر قطعه‌ای پس از ثبت سفارش ناموجود شود یا خطای آشکاری در قیمت یا موجودی پیش بیاید، پیش از هر اقدامی با شما تماس می‌گیریم و سفارش لغو می‌شود.",
      ],
    },
    {
      id: "prices",
      title: "قیمت‌ها، تخفیف و هدیه",
      body: [
        "همهٔ قیمت‌ها به تومان نمایش داده می‌شوند و مبلغ نهایی پیش از پرداخت در سبد خرید و تسویه حساب نشان داده می‌شود. محاسبهٔ مبلغ در سرور انجام می‌شود و همان مبلغی که هنگام ثبت سفارش نمایش داده شده، ملاک است.",
        "در هر سفارش فقط یک کد تخفیف قابل استفاده است. تخفیف روی جمع کالاها اعمال می‌شود، نه روی هزینهٔ ارسال؛ به همین دلیل آستانهٔ ارسال رایگان پس از کسر تخفیف بررسی می‌شود.",
        `بسته‌بندی هدیه در صفحهٔ تسویه حساب اختیاری است. ${
          giftFee > 0
            ? `هزینهٔ آن ${formatPrice(giftFee)} است و فقط در صورت انتخاب این گزینه به مبلغ سفارش اضافه می‌شود.`
            : "این گزینه در حال حاضر رایگان است."
        } می‌توانید پیام هدیهٔ کوتاهی تا ۲۰۰ نویسه هم بنویسید.`,
      ],
    },
    {
      id: "payment",
      title: "پرداخت",
      body: [
        "در این نسخهٔ نمایشی، پرداخت شبیه‌سازی‌شده (آزمایشی) است و هیچ مبلغی از حساب بانکی کسر نمی‌شود. تأیید یا لغو در صفحهٔ پرداخت فقط مسیر سفارش را بررسی می‌کند و پرداخت واقعی محسوب نمی‌شود.",
        "در این فرایند اطلاعات کارت بانکی جمع‌آوری یا ذخیره نمی‌شود.",
      ],
    },
    {
      id: "shipping",
      title: "ارسال",
      body: [
        `هزینهٔ ارسال ${formatPrice(shippingCost)} است و برای سفارش‌هایی با جمع کالا (پس از تخفیف) ${formatPrice(freeShippingThreshold)} و بیشتر، ارسال رایگان است. این مبالغ پیش از پرداخت نمایش داده می‌شوند و جزئیات کامل در صفحهٔ ارسال و بازگشت آمده است.`,
        `زمان تقریبی رسیدن سفارش ${siteConfig.deliveryTimeText} است؛ این بازه تخمینی است و در روزهای پرترافیک یا برای شهرهای دور ممکن است بیشتر شود.`,
      ],
    },
    {
      id: "returns",
      title: "بازگشت و تعویض",
      body: [
        `بازگشت آسان ${formatNumber(siteConfig.returnWindowDays)} روزه: تا ${formatNumber(siteConfig.returnWindowDays)} روز پس از دریافت کالا، درخواست بازگشت برای قطعهٔ استفاده‌نشده و دارای بسته‌بندی اصلی امکان‌پذیر است. به دلیل رعایت بهداشت، گوشواره پس از باز شدن بسته قابل بازگشت نیست.`,
        "برای ثبت درخواست بازگشت، پیش از هر اقدامی با ما تماس بگیرید یا ایمیل بزنید و شمارهٔ سفارش را ذکر کنید. شرایط و مراحل کامل در صفحهٔ ارسال و بازگشت توضیح داده شده است. چون در این نسخه مبلغی پرداخت نشده، بازپرداخت واقعی هم انجام نمی‌شود.",
      ],
    },
    {
      id: "reviews",
      title: "دیدگاه‌ها",
      body: [
        "دیدگاه فقط از سوی کاربرانی ثبت می‌شود که سفارش تحویل‌شده‌ای شامل آن محصول داشته باشند؛ برای هر محصول فقط یک دیدگاه می‌توانید بنویسید.",
        "دیدگاه‌ها پیش از نمایش عمومی توسط ما بررسی و تأیید می‌شوند و تنها دیدگاه‌های تأییدشده در صفحهٔ محصول نشان داده می‌شوند.",
      ],
    },
    {
      id: "privacy",
      title: "حریم خصوصی و داده‌ها",
      body: [
        "اطلاعاتی که هنگام ثبت‌نام و خرید وارد می‌کنید، مانند نام، شمارهٔ موبایل و نشانی، فقط برای پردازش سفارش، پشتیبانی و بهبود تجربهٔ خرید استفاده می‌شود.",
        "اطلاعات شما برای اهداف تبلیغاتی با اشخاص دیگر به اشتراک گذاشته نمی‌شود و رمز عبور به‌صورت هش‌شده ذخیره می‌شود.",
      ],
    },
    {
      id: "liability",
      title: "مسئولیت و محدودیت‌ها",
      body: [
        "تلاش می‌کنیم مشخصات، تصاویر و موجودی محصولات دقیق باشد؛ با این حال ممکن است رنگ در نمایشگرها کمی متفاوت دیده شود یا در توضیحات خطای جزئی رخ دهد. در چنین مواردی پیش از استفاده با ما تماس بگیرید.",
        "مسئول خسارت‌های ناشی از استفادهٔ نادرست از محصول، نگهداری نامناسب یا حوادث خارج از کنترل ما نیستیم.",
      ],
    },
  ];

  return (
    <article className="flex max-w-3xl flex-col gap-10">
      {sections.map((section, index) => (
        <section
          key={section.id}
          aria-labelledby={`terms-${section.id}`}
          className="flex flex-col gap-3 border-t border-border pt-8 first:border-t-0 first:pt-0"
        >
          <h2
            id={`terms-${section.id}`}
            className="font-heading text-xl font-extrabold text-dark sm:text-2xl"
          >
            <span className="me-2 text-primary">
              {formatNumber(index + 1)}.
            </span>
            {section.title}
          </h2>
          <div className="flex flex-col gap-3 text-sm leading-8 text-foreground/80">
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}

export default function TermsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-10 py-10 sm:gap-14 sm:py-16">
        <header className="flex flex-col gap-4">
          <p className="text-[11px] font-medium tracking-[0.35em] text-primary">
            MONO TERMS
          </p>
          <Reveal>
            <h1 className="font-heading text-3xl font-extrabold text-dark sm:text-4xl">
              قوانین و مقررات
            </h1>
          </Reveal>
          <p className="max-w-2xl text-sm leading-8 text-muted-foreground sm:text-base">
            شرایط خرید، پرداخت، ارسال و بازگشت کالا در مونو اکسسوری. این متن را
            پیش از ثبت سفارش بخوانید.
          </p>
        </header>

        <p className="max-w-3xl rounded-2xl border border-border bg-secondary/40 px-5 py-4 text-sm leading-7 text-muted-foreground">
          {siteConfig.demoNotice}
        </p>

        <Suspense fallback={<TermsSkeleton />}>
          <TermsContent />
        </Suspense>

        <section
          aria-labelledby="terms-help"
          className="flex max-w-3xl flex-col gap-3 rounded-2xl border border-border bg-secondary/40 p-6 sm:p-8"
        >
          <h2
            id="terms-help"
            className="font-heading text-xl font-extrabold text-dark sm:text-2xl"
          >
            سؤالی دربارهٔ این قوانین دارید؟
          </h2>
          <p className="text-sm leading-8 text-foreground/80">
            جزئیات ارسال و بازگشت در صفحهٔ{" "}
            <Link
              href="/shipping-returns"
              className="rounded-md font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              ارسال و بازگشت
            </Link>{" "}
            آمده است. برای هر پرسش دیگری می‌توانید از صفحهٔ{" "}
            <Link
              href="/contact"
              className="rounded-md font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              تماس با ما
            </Link>{" "}
            با ما در ارتباط باشید.
          </p>
        </section>
      </Container>
    </div>
  );
}
