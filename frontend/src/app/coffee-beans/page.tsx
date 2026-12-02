import React, { Suspense } from "react";
import { ProductCatalogView } from "@/components/product/ProductCatalogView";

export const metadata = {
  title: "Coffee Beans & Espresso Blends",
};

export default function CoffeeBeansPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading coffee beans...</div>}>
      <ProductCatalogView
        title="Freshly Roasted Coffee Beans & Blends"
        subtitle="Single-origin Arabica, commercial espresso blends, and traditional filter coffee blends crafted for consistent extraction."
        fixedCategorySlug="coffee-beans"
      />
    </Suspense>
  );
}
