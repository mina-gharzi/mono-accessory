"use client";

import Image from "next/image";
import { useState } from "react";
import { ProductImagePlaceholder } from "@/components/product-image-placeholder";
import { cn } from "@/lib/utils";

type CardImage = { url: string; alt: string };

type ProductCardImageProps = {
  image: CardImage | null;
  secondImage: CardImage | null;
  inStock: boolean;
  sizes?: string;
};

const imageSizes =
  "(min-width: 1280px) 254px, (min-width: 768px) calc(25vw - 34px), calc(50vw - 24px)";

/**
 * Client-only wrapper so the card itself stays a server component. State is
 * limited to image failures; hover and focus crossfade are handled in CSS.
 */
export function ProductCardImage({
  image,
  secondImage,
  inStock,
  sizes = imageSizes,
}: ProductCardImageProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [secondImageFailed, setSecondImageFailed] = useState(false);

  const stockClassName = !inStock && "opacity-60 saturate-50";

  return (
    <>
      <ProductImagePlaceholder />

      {image && !imageFailed ? (
        <Image
          src={image.url}
          alt={image.alt}
          fill
          sizes={sizes}
          className={cn(
            "product-card-image product-card-image--primary",
            stockClassName
          )}
          onError={() => setImageFailed(true)}
        />
      ) : null}

      {secondImage && !secondImageFailed ? (
        <Image
          src={secondImage.url}
          alt=""
          fill
          sizes={sizes}
          loading="lazy"
          className={cn(
            "product-card-image product-card-image--secondary",
            stockClassName
          )}
          onError={() => setSecondImageFailed(true)}
        />
      ) : null}
    </>
  );
}
