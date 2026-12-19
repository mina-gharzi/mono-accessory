-- CreateTable
CREATE TABLE "ProductLook" (
    "productId" TEXT NOT NULL,
    "lookProductId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductLook_pkey" PRIMARY KEY ("productId","lookProductId")
);

-- CreateIndex
CREATE INDEX "ProductLook_productId_idx" ON "ProductLook"("productId");

-- AddForeignKey
ALTER TABLE "ProductLook" ADD CONSTRAINT "ProductLook_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductLook" ADD CONSTRAINT "ProductLook_lookProductId_fkey" FOREIGN KEY ("lookProductId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
