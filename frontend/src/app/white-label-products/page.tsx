import React, { Suspense } from "react";
import { ProductCatalogView } from "@/components/product/ProductCatalogView";

export const metadata = {
  title: "White Label Coffee Products",
};

export default function WhiteLabelProductsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading white label products...</div>}>
      <ProductCatalogView
        title="White Label Coffee Packs & Custom Blends"
        subtitle="Private-label roasted beans and premix solutions ready for custom branding and commercial bulk orders."
        fixedCategorySlug="white-label-coffee"
      />
    </Suspense>
  );
}
