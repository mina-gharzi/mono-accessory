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
};

const imageSizes = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw";

/**
 * Client-only wrapper so the card itself stays a server component. State is
 * limited to image failures; hover and focus crossfade are handled in CSS.
 */
export function ProductCardImage({
  image,
  secondImage,
  inStock,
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
          sizes={imageSizes}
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
          sizes={imageSizes}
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
