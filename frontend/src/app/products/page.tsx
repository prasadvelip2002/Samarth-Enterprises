import React, { Suspense } from "react";
import { ProductCatalogView } from "@/components/product/ProductCatalogView";

export const metadata = {
  title: "All Coffee Products & Equipment",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading catalogue...</div>}>
      <ProductCatalogView
        title="Complete Coffee & Equipment Catalogue"
        subtitle="Explore commercial espresso machines, automatic bean-to-cup systems, roasted coffee beans, vending premixes, and barista accessories."
      />
    </Suspense>
  );
}
