import Image from "next/image";
import { Expand } from "lucide-react";
import {
  ProductGalleryViewer,
  type ProductGalleryImage,
} from "./product-gallery-viewer";

export type { ProductGalleryImage };

type ProductGalleryProps = {
  images: ProductGalleryImage[];
  productName: string;
};

// Exact slot width at each breakpoint: container padding, thumbnail rail and
// the 420px purchase column are subtracted so next/image picks one candidate.
const MAIN_IMAGE_SIZES =
  "(min-width: 1152px) 524px, (min-width: 1024px) calc(100vw - 628px), (min-width: 768px) calc(100vw - 160px), (min-width: 640px) calc(100vw - 64px), calc(100vw - 32px)";

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const firstImage = images[0];

  const initialImage = firstImage ? (
    <Image
      src={firstImage.url}
      alt={firstImage.alt || productName}
      fill
      preload
      fetchPriority="high"
      loading="eager"
      sizes={MAIN_IMAGE_SIZES}
      className="object-cover"
    />
  ) : null;

  const zoomBadge = (
    <span className="pointer-events-none absolute bottom-3 inset-e-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-[11px] font-medium text-foreground">
      <Expand className="size-3.5" aria-hidden="true" />
      بزرگ‌نمایی
    </span>
  );

  return (
    <ProductGalleryViewer
      images={images}
      productName={productName}
      initialImage={initialImage}
      zoomBadge={zoomBadge}
      mainSizes={MAIN_IMAGE_SIZES}
    />
  );
}
