import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import type { ProductCardProduct } from "@/components/product-card";
import type { Prisma } from "../generated/prisma/client";
import { requireAdmin } from "./auth/session";
import { CACHE_TAGS } from "./cache-tags";
import { prisma } from "./db";
import { withReadRetry } from "./db-retry";
import { productCardSelect, toProductCard } from "./products";

export const MAX_PRODUCT_LOOKS = 4;
export const MAX_CART_UPSELLS = 4;
export const MAX_CART_UPSELL_SOURCES = 3;

const INVALID_REQUEST = "درخواست نامعتبر است.";
const PRODUCT_NOT_FOUND = "محصول پیدا نشد.";
const LOOK_LIMIT =
  "حداکثر ۴ محصول می‌توانید در ست قرار دهید.";
const SELF_LOOK = "نمی‌توانید محصول را به خودش ست کنید.";
const DUPLICATE_LOOK = "یک محصول نباید دوبار در ست تکرار شود.";
const UNKNOWN_LOOK = "یکی از محصولات انتخاب‌شده پیدا نشد.";

const idSchema = z.string().trim().min(1).max(64);

const lookIdsSchema = z
  .array(idSchema)
  .max(MAX_PRODUCT_LOOKS, LOOK_LIMIT)
  .refine((ids) => new Set(ids).size === ids.length, DUPLICATE_LOOK);

export type ProductLookValidation =
  | { ok: true; lookProductIds: string[] }
  | { ok: false; message: string };

/** Pure rules shared by the admin mutation and its unit tests. */
export function validateProductLookIds(
  productId: string,
  rawIds: unknown,
  existingIds: ReadonlySet<string>
): ProductLookValidation {
  const parsedProductId = idSchema.safeParse(productId);

  if (!parsedProductId.success) {
    return { ok: false, message: INVALID_REQUEST };
  }

  const parsedIds = lookIdsSchema.safeParse(rawIds);

  if (!parsedIds.success) {
    return {
      ok: false,
      message: parsedIds.error.issues[0]?.message ?? INVALID_REQUEST,
    };
  }

  if (parsedIds.data.includes(parsedProductId.data)) {
    return { ok: false, message: SELF_LOOK };
  }

  if (parsedIds.data.some((id) => !existingIds.has(id))) {
    return { ok: false, message: UNKNOWN_LOOK };
  }

  return { ok: true, lookProductIds: parsedIds.data };
}

/** A product can be added without a choice only when it has one stocked variant. */
export function getAddableVariantId(
  variants: readonly { id: string; stock: number }[]
): string | null {
  if (variants.length !== 1) return null;

  const variant = variants[0];

  return variant.stock > 0 ? variant.id : null;
}

export type ProductLookItem = ProductCardProduct & {
  isActive: boolean;
  addableVariantId: string | null;
};

const productLookSelect = {
  position: true,
  lookProduct: {
    select: {
      ...productCardSelect,
      isActive: true,
      variants: { select: { id: true, stock: true } },
    },
  },
} satisfies Prisma.ProductLookSelect;

/** Public storefront look. Hidden or out-of-stock products are filtered out. */
export async function getProductLooks(
  productId: string
): Promise<ProductLookItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.products);

  const parsed = idSchema.safeParse(productId);

  if (!parsed.success) return [];

  const rows = await withReadRetry(() =>
    prisma.productLook.findMany({
      where: {
        productId: parsed.data,
        lookProduct: {
          isActive: true,
          variants: { some: { stock: { gt: 0 } } },
        },
      },
      orderBy: [{ position: "asc" }, { lookProductId: "asc" }],
      take: MAX_PRODUCT_LOOKS,
      select: productLookSelect,
    })
  );

  return rows.map((row) => ({
    ...toProductCard(row.lookProduct),
    isActive: row.lookProduct.isActive,
    addableVariantId: getAddableVariantId(row.lookProduct.variants),
  }));
}

export type CartUpsellCandidate = {
  id: string;
  isActive: boolean;
  inStock: boolean;
};

/**
 * Picks up to four unseen, available look products from the first three cart
 * products, preserving their order of first appearance.
 */
export function selectCartUpsells<T extends CartUpsellCandidate>(
  looksByProductId: readonly (readonly T[])[],
  cartProductIds: readonly string[]
): T[] {
  const inCart = new Set(cartProductIds);
  const seen = new Set<string>();
  const suggestions: T[] = [];

  for (const looks of looksByProductId.slice(0, MAX_CART_UPSELL_SOURCES)) {
    for (const item of looks) {
      if (suggestions.length >= MAX_CART_UPSELLS) return suggestions;
      if (!item.isActive || !item.inStock) continue;
      if (inCart.has(item.id) || seen.has(item.id)) continue;

      seen.add(item.id);
      suggestions.push(item);
    }
  }

  return suggestions;
}

/** Storefront cart suggestions based on the "ست کن با" looks of cart products. */
export async function getCartUpsells(
  cartProductIds: string[]
): Promise<ProductLookItem[]> {
  const parsed = z.array(idSchema).max(100).safeParse(cartProductIds);

  if (!parsed.success) return [];

  const sourceIds = Array.from(new Set(parsed.data)).slice(
    0,
    MAX_CART_UPSELL_SOURCES
  );

  if (sourceIds.length === 0) return [];

  const lookGroups = await Promise.all(
    sourceIds.map((productId) => getProductLooks(productId))
  );

  return selectCartUpsells(lookGroups, parsed.data);
}

export type AdminProductLook = {
  id: string;
  name: string;
};

export async function getAdminProductLooks(
  productId: string
): Promise<AdminProductLook[]> {
  await requireAdmin();

  const parsed = idSchema.safeParse(productId);

  if (!parsed.success) return [];

  const rows = await prisma.productLook.findMany({
    where: { productId: parsed.data },
    orderBy: [{ position: "asc" }, { lookProductId: "asc" }],
    select: { lookProduct: { select: { id: true, name: true } } },
  });

  return rows.map((row) => row.lookProduct);
}

/** Slugs of pages that show the given product as part of their look. */
export async function findProductLookOwnerSlugs(
  productId: string
): Promise<string[]> {
  await requireAdmin();

  const parsed = idSchema.safeParse(productId);

  if (!parsed.success) return [];

  const rows = await prisma.productLook.findMany({
    where: { lookProductId: parsed.data },
    select: { product: { select: { slug: true } } },
  });

  return rows.map((row) => row.product.slug);
}

type ProductLookClient = Pick<Prisma.TransactionClient, "product" | "productLook">;

type PreparedLooks =
  | {
      ok: true;
      lookProductIds: string[];
      slugs: string[];
      ownerSlug: string;
    }
  | { ok: false; message: string };

async function prepareProductLookIds(
  productId: string,
  rawIds: unknown,
  client: ProductLookClient
): Promise<PreparedLooks> {
  const parsedProductId = idSchema.safeParse(productId);

  if (!parsedProductId.success) {
    return { ok: false, message: INVALID_REQUEST };
  }

  const parsedShape = lookIdsSchema.safeParse(rawIds);

  if (!parsedShape.success) {
    return {
      ok: false,
      message: parsedShape.error.issues[0]?.message ?? INVALID_REQUEST,
    };
  }

  const [owner, rows] = await Promise.all([
    client.product.findUnique({
      where: { id: parsedProductId.data },
      select: { slug: true },
    }),
    client.product.findMany({
      where: { id: { in: parsedShape.data } },
      select: { id: true, slug: true },
    }),
  ]);

  if (!owner) {
    return { ok: false, message: PRODUCT_NOT_FOUND };
  }

  const validation = validateProductLookIds(
    productId,
    parsedShape.data,
    new Set(rows.map((row) => row.id))
  );

  if (!validation.ok) return validation;

  return {
    ok: true,
    lookProductIds: validation.lookProductIds,
    slugs: rows.map((row) => row.slug),
    ownerSlug: owner.slug,
  };
}

async function replaceProductLooks(
  client: ProductLookClient,
  productId: string,
  lookProductIds: string[]
): Promise<void> {
  await client.productLook.deleteMany({ where: { productId } });

  if (lookProductIds.length === 0) return;

  await client.productLook.createMany({
    data: lookProductIds.map((lookProductId, position) => ({
      productId,
      lookProductId,
      position,
    })),
  });
}

export type ProductLookMutationResult =
  | { ok: true; lookProductIds: string[]; ownerSlug: string; slugs: string[] }
  | { ok: false; message: string };

/** Admin mutation. Pass a transaction client to join a larger write. */
export async function setProductLooks(
  productId: string,
  rawIds: unknown,
  client: ProductLookClient = prisma
): Promise<ProductLookMutationResult> {
  await requireAdmin();

  const prepared = await prepareProductLookIds(productId, rawIds, client);

  if (!prepared.ok) return prepared;

  await replaceProductLooks(client, productId, prepared.lookProductIds);

  return {
    ok: true,
    lookProductIds: prepared.lookProductIds,
    ownerSlug: prepared.ownerSlug,
    slugs: prepared.slugs,
  };
}
