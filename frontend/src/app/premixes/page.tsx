import React, { Suspense } from "react";
import { ProductCatalogView } from "@/components/product/ProductCatalogView";

export const metadata = {
  title: "Coffee Premixes & Vending Beverages",
};

export default function PremixesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading coffee premixes...</div>}>
      <ProductCatalogView
        title="Vending Coffee & Hot Beverage Premixes"
        subtitle="Free-flowing classic coffee, cappuccino, and velvety hot chocolate premixes engineered for commercial vending dispensers."
        fixedCategorySlug="coffee-premixes"
      />
    </Suspense>
  );
}
