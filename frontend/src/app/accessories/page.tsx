import React, { Suspense } from "react";
import { ProductCatalogView } from "@/components/product/ProductCatalogView";

export const metadata = {
  title: "Coffee Accessories & Maintenance Products",
};

export default function AccessoriesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading accessories...</div>}>
      <ProductCatalogView
        title="Barista Accessories & Machine Care"
        subtitle="Commercial grinders, milk frothers, stoneware coffee cups, and descaling cleaning products."
        fixedCategorySlug="accessories"
      />
    </Suspense>
  );
}
