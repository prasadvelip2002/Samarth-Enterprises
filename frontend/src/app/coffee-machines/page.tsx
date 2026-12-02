import React, { Suspense } from "react";
import { ProductCatalogView } from "@/components/product/ProductCatalogView";

export const metadata = {
  title: "Coffee Machines — Automatic, Espresso & Commercial",
};

export default function CoffeeMachinesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading coffee machines...</div>}>
      <ProductCatalogView
        title="Commercial & Automatic Coffee Machines"
        subtitle="Fully automatic bean-to-cup systems, commercial espresso machines, and high-volume office premix dispensers."
        fixedCategorySlug="coffee-machines"
      />
    </Suspense>
  );
}
