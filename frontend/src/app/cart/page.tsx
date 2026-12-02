"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppProviders";
import { formatINRDecimal, resolveImageUrl } from "@/lib/utils";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button, Input } from "@/components/ui/primitives";

export default function CartPage() {
  const { cart, updateCartQuantity, removeFromCart, applyCoupon } = useApp();
  const [couponInput, setCouponInput] = useState(cart?.couponCode || "");
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyingCoupon(true);
    try {
      await applyCoupon(couponInput.trim());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Invalid coupon code");
    } finally {
      setApplyingCoupon(false);
    }
  };

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mb-8">
          Shopping Cart
        </h1>

        {!cart || cart.items.length === 0 ? (
          <div className="coffee-card p-14 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-cream-200 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8 text-espresso-700" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-espresso-900">Your Cart is Empty</h2>
            <p className="text-sm text-espresso-600 max-w-md mx-auto">
              Add coffee machines, roasted Arabica beans, vending premixes, or accessories to get started.
            </p>
            <Link href="/products">
              <Button variant="gold" size="lg">Explore Products</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Items Table */}
            <div className="lg:col-span-8 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="coffee-card p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5"
                >
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.productName}
                    className="w-24 h-24 rounded-xl object-cover bg-cream-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="font-serif text-lg font-bold text-espresso-900 hover:text-gold-600"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-espresso-600 mt-0.5">
                      SKU: {item.productSku} • Unit Price: {formatINRDecimal(item.unitPrice)}
                    </p>
                  </div>

                  <div className="inline-flex items-center border border-cream-400 rounded-xl bg-cream-50">
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="p-2 hover:bg-cream-200 rounded-l-xl"
                      aria-label="Decrease"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="p-2 hover:bg-cream-200 rounded-r-xl"
                      aria-label="Increase"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-right min-w-[110px]">
                    <div className="font-bold text-espresso-900">{formatINRDecimal(item.lineTotal)}</div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 mt-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="coffee-card p-6 space-y-5 sticky top-24">
                <h2 className="font-serif text-xl font-bold text-espresso-900">Order Summary</h2>

                <form onSubmit={handleCoupon} className="space-y-2">
                  <label className="text-xs font-semibold text-espresso-700 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-gold-600" /> Apply Coupon (Try: WELCOME10 or CAFE500)
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code"
                    />
                    <Button type="submit" variant="outline" disabled={applyingCoupon}>
                      Apply
                    </Button>
                  </div>
                </form>

                <div className="space-y-2.5 text-sm border-t border-cream-300 pt-4">
                  <div className="flex justify-between text-espresso-700">
                    <span>Subtotal ({cart.totalItems} items)</span>
                    <span>{formatINRDecimal(cart.subtotal)}</span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Discount ({cart.couponCode})</span>
                      <span>-{formatINRDecimal(cart.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-espresso-700">
                    <span>GST / Tax</span>
                    <span>{formatINRDecimal(cart.taxAmount)}</span>
                  </div>
                  <div className="flex justify-between text-espresso-700">
                    <span>Shipping Charges</span>
                    <span>{cart.shippingCharge === 0 ? "FREE" : formatINRDecimal(cart.shippingCharge)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-espresso-900 border-t border-cream-300 pt-3">
                    <span>Grand Total</span>
                    <span>{formatINRDecimal(cart.grandTotal)}</span>
                  </div>
                </div>

                <Link href="/checkout" className="block">
                  <Button variant="gold" size="lg" className="w-full">
                    Proceed to Checkout <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
