"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { ProductDetail, ProductSummary } from "@/types/api";
import { buildWhatsAppLink, formatINR, resolveImageUrl } from "@/lib/utils";
import { useApp } from "@/context/AppProviders";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge, Button, Input, Skeleton, Textarea } from "@/components/ui/primitives";

export default function ProductDetailsPage() {
  const params = useParams();
  const slug = String(params.slug || "");
  const router = useRouter();
  const { user, addToCart, toggleWishlist, isWishlisted, settings } = useApp();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [related, setRelated] = useState<ProductSummary[]>([]);
  const [activeImage, setActiveImage] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Pincode check
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<{
    isServiceable: boolean;
    regionName: string;
    estimatedDelivery: string;
    installationAvailable: boolean;
  } | null>(null);

  // Review form
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const detail = await apiRequest<ProductDetail>(`/api/products/${slug}`, { skipAuth: true });
        if (!mounted) return;
        setProduct(detail);
        setActiveImage(detail.images?.[0]?.imageUrl || detail.primaryImageUrl || "");
        const rel = await apiRequest<ProductSummary[]>(`/api/products/${detail.id}/related?count=4`, { skipAuth: true });
        if (mounted) setRelated(rel);
      } catch {
        if (mounted) setProduct(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (slug) load();
    return () => {
      mounted = false;
    };
  }, [slug]);

  const handleAddToCart = async (goToCheckout = false) => {
    if (!product) return;
    setAdding(true);
    try {
      await addToCart(product.id, qty, !goToCheckout);
      if (goToCheckout) router.push("/checkout");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not add to cart");
    } finally {
      setAdding(false);
    }
  };

  const handlePincodeCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{
        isServiceable: boolean;
        regionName: string;
        estimatedDelivery: string;
        installationAvailable: boolean;
      }>(`/api/checkout/pincode/${encodeURIComponent(pincode.trim())}`, { skipAuth: true });
      setPincodeResult(res);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Invalid pincode");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      await apiRequest(`/api/products/${product.id}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      toast.success("Review submitted!");
      setReviewTitle("");
      setReviewComment("");
      const updated = await apiRequest<ProductDetail>(`/api/products/${product.slug}`, { skipAuth: true });
      setProduct(updated);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <PublicShell>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <Skeleton className="h-[460px] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </PublicShell>
    );
  }

  if (!product) {
    return (
      <PublicShell>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl font-bold text-espresso-900">Product Not Found</h1>
          <p className="text-espresso-600">This item may have been removed or is unavailable.</p>
          <Link href="/products">
            <Button variant="gold">Return to Catalogue</Button>
          </Link>
        </div>
      </PublicShell>
    );
  }

  const featureLines = product.features
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const waHref = buildWhatsAppLink(
    settings.whatsAppNumber,
    `Hello Samarth Enterprises, I am interested in ${product.name} (SKU: ${product.sku}). Please share more details.`
  );

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-16">
        {/* Breadcrumb */}
        <nav className="text-xs text-espresso-600 flex items-center gap-2">
          <Link href="/" className="hover:text-gold-600">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-gold-600">Products</Link>
          <span>/</span>
          <Link href={`/products?category=${product.categorySlug}`} className="hover:text-gold-600">
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="text-espresso-900 font-medium truncate">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-cream-200 border border-cream-300 shadow-sm">
              <img
                src={resolveImageUrl(activeImage || product.primaryImageUrl)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(img.imageUrl)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 ${
                      activeImage === img.imageUrl ? "border-gold-500" : "border-cream-300"
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img.imageUrl)}
                      alt={img.altText || product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Purchase Box */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="gold">{product.brandName}</Badge>
                <Badge variant="muted">{product.categoryName}</Badge>
                <Badge variant={product.inStock ? "success" : "danger"}>
                  {product.inStock ? `In Stock (${product.stockQuantity} units)` : "Out of Stock"}
                </Badge>
                {product.isDemoSample && (
                  <Badge variant="muted">Sample Demo Pricing</Badge>
                )}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-espresso-600">
                <span>SKU: <strong className="text-espresso-900">{product.sku}</strong></span>
                {product.reviewCount > 0 && product.averageRating != null && (
                  <span className="inline-flex items-center gap-1 text-espresso-900 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" />
                    {product.averageRating.toFixed(1)} ({product.reviewCount} reviews)
                  </span>
                )}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-cream-300 space-y-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-espresso-900">{formatINR(product.price)}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-lg text-espresso-600/60 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
                {product.discountPercentage > 0 && (
                  <span className="text-xs font-bold bg-roast-500 text-white px-2.5 py-1 rounded-full">
                    Save {Math.round(product.discountPercentage)}%
                  </span>
                )}
              </div>
              <p className="text-xs text-espresso-600">
                GST calculated at checkout • Sample demo price editable in Admin Dashboard.
              </p>
            </div>

            <p className="text-sm sm:text-base text-espresso-700 leading-relaxed">
              {product.description}
            </p>

            {/* Quantity & Action Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center border border-cream-400 rounded-xl bg-white h-11">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3.5 h-full hover:bg-cream-200 rounded-l-xl"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))}
                    className="px-3.5 h-full hover:bg-cream-200 rounded-r-xl"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <Button
                  size="lg"
                  className="flex-1 min-w-[160px]"
                  disabled={!product.inStock || adding}
                  onClick={() => handleAddToCart(false)}
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </Button>

                <Button
                  variant="gold"
                  size="lg"
                  className="flex-1 min-w-[150px]"
                  disabled={!product.inStock || adding}
                  onClick={() => handleAddToCart(true)}
                >
                  <Zap className="w-4 h-4" /> Buy Now
                </Button>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Add to wishlist"
                  className="h-12 w-12 rounded-xl border border-cream-400 bg-white flex items-center justify-center hover:bg-cream-200"
                >
                  <Heart
                    className={`w-5 h-5 ${isWishlisted(product.id) ? "fill-red-500 text-red-500" : "text-espresso-800"}`}
                  />
                </button>
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 py-2.5 text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Enquire on WhatsApp about {product.name}
              </a>
            </div>

            {/* Pincode Delivery Check */}
            <div className="p-4 rounded-2xl bg-cream-200/60 border border-cream-300 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-espresso-800">
                <MapPin className="w-4 h-4 text-gold-600" /> Check Delivery & Installation Availability
              </div>
              <form onSubmit={handlePincodeCheck} className="flex gap-2">
                <Input
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit pincode (e.g. 400001)"
                  maxLength={6}
                  className="h-9"
                />
                <Button type="submit" size="sm" variant="outline">
                  Check
                </Button>
              </form>
              {pincodeResult && (
                <div className="text-xs text-espresso-800 flex items-start gap-2 pt-1">
                  <Truck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">{pincodeResult.regionName}</div>
                    <div>
                      Estimated Delivery: {pincodeResult.estimatedDelivery} •{" "}
                      {pincodeResult.installationAvailable
                        ? "Onsite Technician Installation Available"
                        : "Courier Delivery (Remote Setup Support)"}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Features & Technical Specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 coffee-card p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-espresso-900">Key Highlights</h2>
            <ul className="space-y-3">
              {featureLines.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-espresso-700">
                  <Check className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 coffee-card p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-bold text-espresso-900">
                Technical Specifications
              </h2>
              <span className="text-xs text-espresso-600">Editable via Admin Panel</span>
            </div>
            <div className="divide-y divide-cream-200 border border-cream-300 rounded-xl overflow-hidden">
              {product.specifications.map((spec) => (
                <div
                  key={spec.id}
                  className="grid grid-cols-1 sm:grid-cols-3 bg-white px-4 py-3 text-sm"
                >
                  <div className="font-semibold text-espresso-800">{spec.specKey}</div>
                  <div className="sm:col-span-2 text-espresso-600">{spec.specValue}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="coffee-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-espresso-900">Customer Reviews</h2>
              <p className="text-sm text-espresso-600">
                {product.reviewCount > 0
                  ? `${product.averageRating?.toFixed(1)} average rating from ${product.reviewCount} review(s)`
                  : "No customer reviews yet for this product."}
              </p>
            </div>
          </div>

          {product.reviews.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {product.reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-xl bg-cream-50 border border-cream-300 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-gold-500 text-gold-500" />
                      ))}
                    </div>
                    {rev.isVerifiedPurchase && <Badge variant="success">Verified Buyer</Badge>}
                  </div>
                  <h4 className="font-semibold text-sm text-espresso-900">{rev.title}</h4>
                  <p className="text-xs text-espresso-700">{rev.comment}</p>
                  <div className="text-[11px] text-espresso-600">— {rev.reviewerName}</div>
                </div>
              ))}
            </div>
          )}

          {user ? (
            <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-cream-300 space-y-3 max-w-xl">
              <h3 className="font-serif text-lg font-semibold text-espresso-900">Write a Review</h3>
              <div className="flex items-center gap-2 text-sm">
                <span>Rating:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${n <= rating ? "fill-gold-500 text-gold-500" : "text-cream-400"}`}
                    />
                  </button>
                ))}
              </div>
              <Input
                required
                placeholder="Review headline"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
              />
              <Textarea
                required
                placeholder="Share your experience with this product..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              <Button type="submit" disabled={submittingReview}>
                {submittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          ) : (
            <div className="text-xs text-espresso-600 pt-2">
              <Link href="/login" className="text-gold-600 font-semibold hover:underline">
                Sign in
              </Link>{" "}
              to leave a verified review.
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="space-y-6">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900">
              Related Coffee Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
