import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";

// Container is max-w-6xl (1152px) with px-4 on mobile and px-8 from sm up.
const mobileSizes =
  "(min-width: 768px) calc(100vw - 64px), calc(100vw - 32px)";
const desktopSizes =
  "(min-width: 1152px) 1088px, (min-width: 768px) calc(100vw - 64px)";

export function Hero() {
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    alt: "",
    sizes: desktopSizes,
    src: "/images/hero/hero-desktop.jpg",
    width: 2400,
    height: 1200,
    quality: 75,
  });

  return (
    <section className="pt-6 sm:pt-10">
      <link
        rel="preload"
        as="image"
        media="(min-width: 768px)"
        imageSrcSet={desktopSrcSet}
        imageSizes={desktopSizes}
        fetchPriority="high"
      />
      <Container>
        <div className="relative isolate flex aspect-4/5 overflow-hidden rounded-3xl bg-dark sm:aspect-2/1">
          <picture>
            <source
              media="(min-width: 768px)"
              srcSet={desktopSrcSet}
              sizes={desktopSizes}
            />
            <Image
              src="/images/hero/hero-mobile.jpg"
              alt=""
              fill
              sizes={mobileSizes}
              quality={75}
              loading="eager"
              preload
              fetchPriority="high"
              className="object-cover"
            />
          </picture>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-dark/80 via-dark/10 to-transparent sm:bg-linear-to-l sm:from-dark/70 sm:via-dark/10 sm:to-transparent"
          />

          <div className="relative mt-auto flex flex-col items-start gap-6 p-6 sm:my-auto sm:p-12 lg:p-16">
            <p className="text-[11px] font-medium tracking-[0.4em] text-primary-foreground/80">
              MONO
            </p>
            <h1 className="font-heading text-4xl font-extrabold leading-[1.3] text-primary-foreground sm:text-5xl lg:text-6xl">
              درخشش ساده،
              <br />
              برای هر روز.
            </h1>
            <Button
              asChild
              size="lg"
              className="rounded-full bg-primary-foreground px-7 text-dark hover:bg-primary-foreground/90"
            >
              <Link href="/shop">
                مشاهدهٔ فروشگاه
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
