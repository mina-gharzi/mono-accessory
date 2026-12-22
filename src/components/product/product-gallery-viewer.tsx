"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Suspense, useState, type ReactNode } from "react";
import { ProductImagePlaceholder } from "@/components/product-image-placeholder";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const ProductGalleryZoom = dynamic(
  () => import("./product-gallery-zoom").then((mod) => mod.ProductGalleryZoom),
  { ssr: false }
);

export type ProductGalleryImage = {
  url: string;
  alt: string;
};

type ProductGalleryViewerProps = {
  images: ProductGalleryImage[];
  productName: string;
  initialImage: ReactNode;
  zoomBadge: ReactNode;
  mainSizes: string;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function ProductGalleryViewer({
  images,
  productName,
  initialImage,
  zoomBadge,
  mainSizes,
}: ProductGalleryViewerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const [openLightbox, setOpenLightbox] = useState(false);

  const total = images.length;
  const activeImage = images[activeIndex] ?? null;
  const activeFailed = activeImage ? Boolean(failed[activeImage.url]) : true;

  function markFailed(url: string) {
    setFailed((current) => ({ ...current, [url]: true }));
  }

  const mainImage =
    activeImage && !activeFailed ? (
      activeIndex === 0 && initialImage ? (
        initialImage
      ) : (
        <Image
          src={activeImage.url}
          alt={activeImage.alt || productName}
          fill
          fetchPriority="high"
          sizes={mainSizes}
          className="object-cover"
        />
      )
    ) : null;

  const mainContent = activeImage ? (
    <div
      className="relative aspect-4/5 w-full overflow-hidden rounded-lg bg-secondary/60"
      onError={() => markFailed(activeImage.url)}
    >
      {mainImage ?? <ProductImagePlaceholder iconClassName="size-14" />}
      {mainImage ? zoomBadge : null}
    </div>
  ) : (
    <div className="relative aspect-4/5 w-full overflow-hidden rounded-lg bg-secondary/60">
      <ProductImagePlaceholder iconClassName="size-14" />
    </div>
  );

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row">
        {total > 1 ? (
          <div
            role="group"
            aria-label="تصاویر محصول"
            className="order-2 flex gap-3 overflow-x-auto pb-1 md:order-1 md:w-20 md:shrink-0 md:flex-col md:overflow-visible md:pb-0"
          >
            {images.map((image, index) => {
              const selected = index === activeIndex;

              return (
                <button
                  key={`${image.url}-${index}`}
                  type="button"
                  aria-label={`نمایش تصویر ${formatNumber(index + 1)} از ${formatNumber(total)}`}
                  aria-pressed={selected}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    "relative size-16 shrink-0 overflow-hidden rounded-md border bg-secondary/60 transition-colors md:size-20",
                    selected
                      ? "border-primary"
                      : "border-border hover:border-primary/50",
                    focusRing
                  )}
                >
                  {failed[image.url] ? (
                    <ProductImagePlaceholder iconClassName="size-4" />
                  ) : (
                    <Image
                      src={image.url}
                      alt=""
                      fill
                      sizes="80px"
                      loading="lazy"
                      className="object-cover"
                      onError={() => markFailed(image.url)}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="order-1 min-w-0 flex-1 md:order-2">
          {!activeImage || activeFailed ? (
            mainContent
          ) : zoomEnabled ? (
            <Suspense fallback={mainContent}>
              <ProductGalleryZoom
                open={openLightbox}
                onOpenChange={setOpenLightbox}
                images={images}
                productName={productName}
                activeIndex={activeIndex}
                onActiveIndexChange={setActiveIndex}
                failed={failed}
                onImageError={markFailed}
                mainImage={mainImage}
                zoomBadge={zoomBadge}
              />
            </Suspense>
          ) : (
            <button
              type="button"
              onClick={() => {
                setZoomEnabled(true);
                setOpenLightbox(true);
              }}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setZoomEnabled(true);
              }}
              onFocus={() => setZoomEnabled(true)}
              onError={() => {
                if (activeImage) markFailed(activeImage.url);
              }}
              aria-label={`بزرگ‌نمایی تصویر ${productName}`}
              className={cn(
                "group relative block aspect-4/5 w-full cursor-zoom-in overflow-hidden rounded-lg bg-secondary/60",
                focusRing
              )}
            >
              {mainImage}
              {zoomBadge}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
