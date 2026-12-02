"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Grid3X3,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import {
  Brand,
  Category,
  PagedResult,
  ProductSummary,
  ProductType,
} from "@/types/api";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductCard } from "@/components/product/ProductCard";
import { Button, Input, Skeleton } from "@/components/ui/primitives";

interface ProductCatalogViewProps {
  title: string;
  subtitle: string;
  fixedCategorySlug?: string;
  fixedProductType?: ProductType;
}

export function ProductCatalogView({
  title,
  subtitle,
  fixedCategorySlug,
  fixedProductType,
}: ProductCatalogViewProps) {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = fixedCategorySlug || searchParams.get("category") || "";
  const initialBrand = searchParams.get("brand") || "";

  const [products, setProducts] = useState<PagedResult<ProductSummary> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(initialSearch);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [brandSlug, setBrandSlug] = useState(initialBrand);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("latest");
  const [page, setPage] = useState(1);
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    if (!fixedCategorySlug) {
      setCategorySlug(searchParams.get("category") || "");
    }
    setBrandSlug(searchParams.get("brand") || "");
  }, [searchParams, fixedCategorySlug]);

  useEffect(() => {
    Promise.all([
      apiRequest<Category[]>("/api/categories", { skipAuth: true }),
      apiRequest<Brand[]>("/api/brands", { skipAuth: true }),
    ])
      .then(([c, b]) => {
        setCategories(c);
        setBrands(b);
      })
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (categorySlug) qs.set("categorySlug", categorySlug);
      if (brandSlug) qs.set("brandSlug", brandSlug);
      if (fixedProductType) qs.set("productType", fixedProductType);
      if (minPrice) qs.set("minPrice", minPrice);
      if (maxPrice) qs.set("maxPrice", maxPrice);
      if (inStockOnly) qs.set("inStock", "true");
      qs.set("sortBy", sortBy);
      qs.set("page", String(page));
      qs.set("pageSize", "12");

      const data = await apiRequest<PagedResult<ProductSummary>>(
        `/api/products?${qs.toString()}`,
        { skipAuth: true }
      );
      setProducts(data);
    } catch {
      setProducts({ items: [], page: 1, pageSize: 12, totalCount: 0, totalPages: 0 });
    } finally {
      setLoading(false);
    }
  }, [search, categorySlug, brandSlug, fixedProductType, minPrice, maxPrice, inStockOnly, sortBy, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const resetFilters = () => {
    setSearch("");
    if (!fixedCategorySlug) setCategorySlug("");
    setBrandSlug("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSortBy("latest");
    setPage(1);
  };

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-espresso-700 block mb-2">
          Search
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-espresso-600 absolute left-3 top-3" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Name, SKU, brand..."
            className="pl-9"
          />
        </div>
      </div>

      {!fixedCategorySlug && (
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-espresso-700 block mb-2">
            Category
          </label>
          <select
            value={categorySlug}
            onChange={(e) => {
              setCategorySlug(e.target.value);
              setPage(1);
            }}
            className="w-full h-10 rounded-xl border border-cream-400 bg-white px-3 text-sm text-espresso-900"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name} ({c.productCount})
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-espresso-700 block mb-2">
          Brand
        </label>
        <select
          value={brandSlug}
          onChange={(e) => {
            setBrandSlug(e.target.value);
            setPage(1);
          }}
          className="w-full h-10 rounded-xl border border-cream-400 bg-white px-3 text-sm text-espresso-900"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-espresso-700 block mb-2">
          Price Range (₹)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
          />
          <Input
            type="number"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm font-medium text-espresso-800 cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => {
            setInStockOnly(e.target.checked);
            setPage(1);
          }}
          className="rounded border-cream-400 text-gold-600 focus:ring-gold-500 h-4 w-4"
        />
        In Stock Only
      </label>

      <Button variant="outline" size="sm" className="w-full" onClick={resetFilters}>
        Reset All Filters
      </Button>
    </div>
  );

  return (
    <PublicShell>
      {/* Header Banner */}
      <section className="bg-espresso-900 text-cream-50 py-12 border-b border-espresso-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
            Samarth Enterprises Catalogue • Demo Pricing
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-1.5">{title}</h1>
          <p className="text-cream-300 text-sm sm:text-base mt-2 max-w-2xl">{subtitle}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="coffee-card p-6 sticky top-24">{FilterPanel}</div>
        </aside>

        {/* Product Area */}
        <div className="lg:col-span-9 space-y-6">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-cream-300">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </Button>
              <span className="text-sm text-espresso-700 font-medium">
                {products ? `${products.totalCount} products found` : "Loading..."}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-cream-400 bg-cream-50 px-3 text-xs font-medium text-espresso-900"
              >
                <option value="latest">Sort: Latest</option>
                <option value="popularity">Sort: Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>

              <div className="flex border border-cream-400 rounded-xl overflow-hidden">
                <button
                  onClick={() => setLayout("grid")}
                  aria-label="Grid view"
                  className={`p-2 ${layout === "grid" ? "bg-espresso-900 text-white" : "bg-white text-espresso-700"}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setLayout("list")}
                  aria-label="List view"
                  className={`p-2 ${layout === "list" ? "bg-espresso-900 text-white" : "bg-white text-espresso-700"}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid / List */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-96 w-full" />
              ))}
            </div>
          ) : !products || products.items.length === 0 ? (
            <div className="coffee-card p-12 text-center space-y-3">
              <h3 className="font-serif text-xl font-bold text-espresso-900">No Matching Products</h3>
              <p className="text-sm text-espresso-600 max-w-md mx-auto">
                Try adjusting your search query, brand filter, or price range to view available coffee machines and supplies.
              </p>
              <Button variant="gold" onClick={resetFilters}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div
                className={
                  layout === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                    : "space-y-4"
                }
              >
                {products.items.map((p) => (
                  <ProductCard key={p.id} product={p} layout={layout} />
                ))}
              </div>

              {/* Pagination */}
              {products.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-sm font-medium text-espresso-800 px-3">
                    Page {page} of {products.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= products.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-espresso-950/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-cream-50 h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-cream-300">
              <h3 className="font-serif text-lg font-bold">Filter Products</h3>
              <button onClick={() => setMobileFiltersOpen(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </PublicShell>
  );
}
