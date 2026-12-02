"use client";

import React from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { formatINRDecimal, resolveImageUrl } from "@/lib/utils";
import { Button } from "@/components/ui/primitives";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartQuantity, removeFromCart } = useApp();

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-espresso-950/50 backdrop-blur-xs transition-opacity"
        onClick={() => setCartOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-cream-50 h-full flex flex-col shadow-2xl border-l border-cream-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-cream-300 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-gold-600" />
            <h2 className="font-serif text-lg font-semibold text-espresso-900">
              Your Cart ({cart?.totalItems ?? 0})
            </h2>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-lg hover:bg-cream-200 text-espresso-700"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!cart || cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-cream-200 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-espresso-600" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-espresso-900 mb-1">
                Your coffee cart is empty
              </h3>
              <p className="text-sm text-espresso-600 max-w-xs mb-6">
                Explore commercial espresso machines, freshly roasted beans, and office premixes.
              </p>
              <Link href="/products" onClick={() => setCartOpen(false)}>
                <Button variant="gold">Browse Catalogue</Button>
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 bg-white p-3.5 rounded-2xl border border-cream-300 shadow-2xs"
              >
                <img
                  src={resolveImageUrl(item.imageUrl)}
                  alt={item.productName}
                  className="w-20 h-20 rounded-xl object-cover bg-cream-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={() => setCartOpen(false)}
                    className="font-medium text-sm text-espresso-900 hover:text-gold-600 line-clamp-1"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-espresso-600 mt-0.5">SKU: {item.productSku}</p>
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-cream-400 rounded-lg bg-cream-50">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 hover:bg-cream-200 rounded-l-lg"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-cream-200 rounded-r-lg"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-espresso-900">
                      {formatINRDecimal(item.lineTotal)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="self-start p-1.5 text-espresso-600 hover:text-red-600 rounded-lg"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {cart && cart.items.length > 0 && (
          <div className="border-t border-cream-300 bg-white p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-espresso-600">
                <span>Subtotal</span>
                <span>{formatINRDecimal(cart.subtotal)}</span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount ({cart.couponCode})</span>
                  <span>-{formatINRDecimal(cart.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-espresso-600">
                <span>Estimated Tax & Shipping</span>
                <span>{formatINRDecimal(cart.taxAmount + cart.shippingCharge)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-espresso-900 pt-2 border-t border-cream-200">
                <span>Grand Total</span>
                <span>{formatINRDecimal(cart.grandTotal)}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link href="/cart" onClick={() => setCartOpen(false)}>
                <Button variant="outline" className="w-full">
                  View Cart
                </Button>
              </Link>
              <Link href="/checkout" onClick={() => setCartOpen(false)}>
                <Button variant="gold" className="w-full">
                  Checkout <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
