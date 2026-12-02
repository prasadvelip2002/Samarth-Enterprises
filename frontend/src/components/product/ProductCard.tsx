"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star, Eye } from "lucide-react";
import { ProductSummary } from "@/types/api";
import { formatINR, resolveImageUrl } from "@/lib/utils";
import { useApp } from "@/context/AppProviders";
import { Badge, Button } from "@/components/ui/primitives";

export function ProductCard({
  product,
  layout = "grid",
}: {
  product: ProductSummary;
  layout?: "grid" | "list";
}) {
  const { addToCart, toggleWishlist, isWishlisted } = useApp();
  const [adding, setAdding] = useState(false);
  const wishlisted = isWishlisted(product.id);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    setAdding(true);
    try {
      await addToCart(product.id, 1, true);
    } finally {
      setAdding(false);
    }
  };

  if (layout === "list") {
    return (
      <div className="coffee-card p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-center">
        <Link
          href={`/products/${product.slug}`}
          className="relative w-full sm:w-52 h-48 rounded-xl overflow-hidden bg-cream-200 shrink-0 group"
        >
          <img
            src={resolveImageUrl(product.primaryImageUrl)}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {product.discountPercentage > 0 && (
            <span className="absolute top-2.5 left-2.5 bg-roast-500 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
              {Math.round(product.discountPercentage)}% OFF
            </span>
          )}
        </Link>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gold-600">
              {product.brandName} • {product.categoryName}
            </span>
            <Badge variant={product.inStock ? "success" : "danger"}>
              {product.inStock ? "In Stock" : "Out of Stock"}
            </Badge>
          </div>
          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="font-serif text-xl font-semibold text-espresso-900 hover:text-gold-600 transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-sm text-espresso-600 line-clamp-2">{product.shortDescription}</p>

          {product.reviewCount > 0 && product.averageRating != null && (
            <div className="flex items-center gap-1.5 text-xs text-espresso-700">
              <Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" />
              <span className="font-semibold">{product.averageRating.toFixed(1)}</span>
              <span className="text-espresso-600">({product.reviewCount} reviews)</span>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-xl font-bold text-espresso-900">{formatINR(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-espresso-600/60 line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              {product.isDemoSample && (
                <span className="text-[11px] text-espresso-600/70">Demo Price</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="h-9 w-9 rounded-xl border border-cream-400 flex items-center justify-center hover:bg-cream-200 transition-colors"
              >
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-red-500 text-red-500" : "text-espresso-700"}`} />
              </button>
              <Link href={`/products/${product.slug}`}>
                <Button variant="outline" size="sm">
                  <Eye className="w-3.5 h-3.5" /> View Details
                </Button>
              </Link>
              <Button size="sm" onClick={handleAdd} disabled={!product.inStock || adding}>
                <ShoppingBag className="w-3.5 h-3.5" /> {adding ? "Adding..." : "Add to Cart"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="coffee-card overflow-hidden flex flex-col group">
      <Link href={`/products/${product.slug}`} className="relative aspect-[4/3] bg-cream-200 overflow-hidden">
        <img
          src={resolveImageUrl(product.primaryImageUrl)}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discountPercentage > 0 && (
            <span className="bg-roast-500 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm">
              {Math.round(product.discountPercentage)}% OFF
            </span>
          )}
          {!product.inStock && (
            <span className="bg-espresso-900/85 text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
              Out of Stock
            </span>
          )}
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label="Add to wishlist"
          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm border border-cream-300 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
        >
          <Heart className={`w-4 h-4 ${wishlisted ? "fill-red-500 text-red-500" : "text-espresso-800"}`} />
        </button>
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-600 truncate">
            {product.brandName}
          </span>
          <span className={`text-[11px] font-medium ${product.inStock ? "text-emerald-700" : "text-red-600"}`}>
            {product.inStock ? "In Stock" : "Unavailable"}
          </span>
        </div>

        <Link href={`/products/${product.slug}`} className="block mb-1.5">
          <h3 className="font-serif text-lg font-semibold text-espresso-900 group-hover:text-gold-600 transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-espresso-600 line-clamp-2 mb-3">{product.shortDescription}</p>

        {product.reviewCount > 0 && product.averageRating != null && (
          <div className="flex items-center gap-1 text-xs text-espresso-800 mb-2">
            <Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" />
            <span className="font-semibold">{product.averageRating.toFixed(1)}</span>
            <span className="text-espresso-600">({product.reviewCount})</span>
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-cream-300/70 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-espresso-900">{formatINR(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-espresso-600/60 line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>
            {product.isDemoSample && (
              <span className="text-[10px] uppercase tracking-wide text-espresso-600/70 bg-cream-200 px-1.5 py-0.5 rounded">
                Demo
              </span>
            )}
          </div>

          <div className="grid grid-cols-5 gap-2">
            <Button
              size="sm"
              className="col-span-3"
              onClick={handleAdd}
              disabled={!product.inStock || adding}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {adding ? "Adding..." : "Add to Cart"}
            </Button>
            <Link href={`/products/${product.slug}`} className="col-span-2">
              <Button variant="outline" size="sm" className="w-full">
                Details
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
