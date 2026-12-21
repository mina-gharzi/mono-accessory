import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="border-b border-primary/10 pt-6 pb-10 sm:pt-10 sm:pb-14">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
          <div className="flex max-w-xl flex-col items-start">
            <p className="text-xs font-medium tracking-[0.18em] text-primary/75">
              رویای درخششِ تو
            </p>

            <h1 className="mt-5 font-heading text-5xl leading-[1.08] font-extrabold text-dark sm:text-6xl lg:text-7xl">
              درخششِ ساده،
              <span className="mt-2 block text-primary">همیشگی</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-muted-foreground sm:text-lg">
              جواهرات استیل و اکسسوری‌هایی که هر روز کنارتان می‌مانند؛ ظریف،
              بادوام و ساختنی برای استایل خودتان.
            </p>

            <Button
              asChild
              size="lg"
              className="mt-8 h-12 rounded-full px-8 text-base"
            >
              <Link href="/shop">
                خرید از مجموعه
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="mx-auto w-full max-w-[34rem] lg:max-w-none">
            <div className="arch-frame relative aspect-[4/5] bg-secondary/40">
              <Image
                src="/images/hero/hero-mobile.jpg"
                alt="اکسسوری‌های مونو در نمای نزدیک"
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1024px) 42vw, (min-width: 640px) 70vw, 92vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(255_249_242/0.02)_0%,rgb(45_0_0/0.08)_100%)]"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
