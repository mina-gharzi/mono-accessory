"use client";

import dynamic from "next/dynamic";
import { useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ProductGalleryImage } from "./product-gallery-viewer";

const ProductLightbox = dynamic(
  () => import("./product-lightbox").then((mod) => mod.ProductLightbox),
  { ssr: false }
);

type ProductGalleryZoomProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: ProductGalleryImage[];
  productName: string;
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  failed: Record<string, boolean>;
  onImageError: (url: string) => void;
  mainImage: ReactNode;
  zoomBadge: ReactNode;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Loaded only after the first interaction with the main gallery image.
 */
export function ProductGalleryZoom({
  open,
  onOpenChange,
  images,
  productName,
  activeIndex,
  onActiveIndexChange,
  failed,
  onImageError,
  mainImage,
  zoomBadge,
}: ProductGalleryZoomProps) {
  const [lightboxOpen, setLightboxOpen] = useState(open);
  const activeImage = images[activeIndex] ?? null;

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse") return;

    const image = event.currentTarget.querySelector("img");
    if (!image) return;

    const rect = event.currentTarget.getBoundingClientRect();

    image.style.transformOrigin = `${((event.clientX - rect.left) / rect.width) * 100}% ${((event.clientY - rect.top) / rect.height) * 100}%`;
  }

  function resetPointerOrigin(event: PointerEvent<HTMLButtonElement>) {
    const image = event.currentTarget.querySelector("img");
    if (image) image.style.transformOrigin = "50% 50%";
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointerOrigin}
        onError={() => {
          if (activeImage) onImageError(activeImage.url);
        }}
        aria-label={`بزرگ‌نمایی تصویر ${productName}`}
        className={cn(
          "gallery-zoom group relative block aspect-4/5 w-full cursor-zoom-in overflow-hidden rounded-lg bg-secondary/60",
          focusRing
        )}
      >
        {mainImage}
        {zoomBadge}
      </button>

      {lightboxOpen ? (
        <ProductLightbox
          open={lightboxOpen}
          onOpenChange={(next) => {
            setLightboxOpen(next);
            onOpenChange(next);
          }}
          images={images}
          productName={productName}
          activeIndex={activeIndex}
          onActiveIndexChange={onActiveIndexChange}
          failed={failed}
          onImageError={onImageError}
        />
      ) : null}
    </>
  );
}
