import { Container } from "@/components/container";
import { ShopResultsSkeleton } from "@/components/shop/product-grid";

export default function Loading() {
  return (
    <div className="flex flex-1 flex-col">
      <Container className="flex flex-col gap-8 py-10 sm:py-14">
        <div className="flex flex-col gap-4 sm:gap-5" aria-hidden="true">
          <div className="h-3 w-24 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
          <div className="flex flex-col gap-3">
            <div className="h-10 w-full max-w-2xl animate-pulse rounded-sm bg-muted motion-reduce:animate-none sm:h-14" />
            <div className="h-10 w-2/3 max-w-xl animate-pulse rounded-sm bg-muted motion-reduce:animate-none sm:hidden" />
            <div className="h-4 w-full max-w-md animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
          </div>
        </div>
        <ShopResultsSkeleton />
      </Container>
    </div>
  );
}
