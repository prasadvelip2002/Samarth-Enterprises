"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  CreditCard,
  FileText,
  MapPin,
  ShieldAlert,
  Truck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest, getOrCreateGuestToken } from "@/lib/api-client";
import { useApp } from "@/context/AppProviders";
import { Address, Order, PaymentMethod } from "@/types/api";
import { formatINRDecimal } from "@/lib/utils";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Input, Textarea } from "@/components/ui/primitives";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z.string().min(8, "Valid mobile number is required"),
  shippingAddress: z.string().min(5, "Delivery address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "6-digit Indian pincode required"),
  notes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface CheckoutResponseData {
  order: Order;
  razorpayOrder?: {
    razorpayOrderId: string;
    keyId: string;
    amountInPaise: number;
    currency: string;
    orderNumber: string;
    isConfigured: boolean;
  };
}

export default function CheckoutPage() {
  const { user, cart, settings, refreshCart } = useApp();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.codEnabled ? "COD" : "QuoteRequest"
  );
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [razorpayPending, setRazorpayPending] = useState<CheckoutResponseData["razorpayOrder"] | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: user?.fullName || "",
      customerEmail: user?.email || "",
      customerPhone: user?.phone || "",
      shippingAddress: "",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (user) {
      setValue("customerName", user.fullName);
      setValue("customerEmail", user.email);
      setValue("customerPhone", user.phone);
      apiRequest<Address[]>("/api/auth/addresses")
        .then((addrs) => {
          setSavedAddresses(addrs);
          const def = addrs.find((a) => a.isDefault) || addrs[0];
          if (def) {
            setValue("shippingAddress", `${def.addressLine1}${def.addressLine2 ? `, ${def.addressLine2}` : ""}`);
            setValue("city", def.city);
            setValue("state", def.state);
            setValue("pincode", def.pincode);
          }
        })
        .catch(() => {});
    }
  }, [user, setValue]);

  const formVals = watch();

  const goNext = async (target: 2 | 3 | 4) => {
    if (target === 2) {
      const ok = await trigger(["customerName", "customerEmail", "customerPhone"]);
      if (!ok) return;
    }
    if (target === 3) {
      const ok = await trigger(["shippingAddress", "city", "state", "pincode"]);
      if (!ok) return;
    }
    setStep(target);
  };

  const onSubmitOrder = async (data: CheckoutFormValues) => {
    setPlacing(true);
    try {
      const guestToken = user ? undefined : getOrCreateGuestToken();
      const res = await apiRequest<CheckoutResponseData>("/api/checkout", {
        method: "POST",
        body: JSON.stringify({
          ...data,
          paymentMethod,
          couponCode: cart?.couponCode || undefined,
          guestToken,
        }),
      });
      setConfirmedOrder(res.order);
      setRazorpayPending(res.razorpayOrder || null);
      setStep(5);
      await refreshCart();
      toast.success(`Order ${res.order.orderNumber} created!`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  if (step === 5 && confirmedOrder) {
    return (
      <PublicShell>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
          <div className="coffee-card p-8 sm:p-10 space-y-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <Badge variant="gold">{confirmedOrder.orderNumber}</Badge>
              <h1 className="font-serif text-3xl font-bold text-espresso-900 mt-3">
                {confirmedOrder.paymentMethod === "Razorpay" && confirmedOrder.paymentStatus !== "Paid"
                  ? "Order Created — Awaiting Payment Verification"
                  : "Thank You! Your Order is Received"}
              </h1>
              <p className="text-sm text-espresso-600 mt-2">
                Status: <strong>{confirmedOrder.orderStatus}</strong> • Payment Status:{" "}
                <strong>{confirmedOrder.paymentStatus}</strong>
              </p>
            </div>

            {confirmedOrder.paymentMethod === "Razorpay" && razorpayPending && !razorpayPending.isConfigured && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-left text-xs text-amber-900 flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 shrink-0 text-amber-700" />
                <div>
                  <div className="font-bold">Razorpay Gateway Credentials Pending Configuration</div>
                  <p className="mt-1">
                    Per security requirements, this online order remains in <strong>Pending</strong> payment
                    status and is <strong>not marked paid</strong> without verified Razorpay signature confirmation
                    from the backend. Configure <code>Razorpay:KeyId</code> and <code>Razorpay:KeySecret</code> in
                    backend settings to enable live checkout popups.
                  </p>
                </div>
              </div>
            )}

            <div className="text-left border-t border-cream-300 pt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-espresso-600">Customer</span>
                <span className="font-medium">{confirmedOrder.customerName} ({confirmedOrder.customerPhone})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-espresso-600">Delivery Address</span>
                <span className="font-medium text-right">
                  {confirmedOrder.shippingAddress}, {confirmedOrder.city}, {confirmedOrder.state} - {confirmedOrder.pincode}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-espresso-900 pt-2 border-t border-cream-200">
                <span>Grand Total</span>
                <span>{formatINRDecimal(confirmedOrder.grandTotal)}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {user && (
                <Link href="/account?tab=orders">
                  <Button variant="default">View Order History & Invoice</Button>
                </Link>
              )}
              <Link href="/products">
                <Button variant="gold">Continue Shopping</Button>
              </Link>
            </div>
          </div>
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">Checkout</h1>
          <div className="flex flex-wrap gap-2 mt-4">
            {[
              { id: 1, label: "1. Customer Info", icon: User },
              { id: 2, label: "2. Delivery Address", icon: MapPin },
              { id: 3, label: "3. Order Summary", icon: FileText },
              { id: 4, label: "4. Payment & Place Order", icon: CreditCard },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => s.id < step && setStep(s.id as 1 | 2 | 3 | 4)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    step === s.id
                      ? "bg-espresso-900 text-white border-espresso-900"
                      : step > s.id
                      ? "bg-gold-500/15 text-gold-600 border-gold-500/30"
                      : "bg-white text-espresso-600 border-cream-300"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {!cart || cart.items.length === 0 ? (
          <div className="coffee-card p-10 text-center space-y-4">
            <h2 className="font-serif text-2xl font-bold">No items in cart</h2>
            <Link href="/products">
              <Button variant="gold">Browse Products</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmitOrder)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              {/* Step 1: Customer Information */}
              {step === 1 && (
                <div className="coffee-card p-6 sm:p-8 space-y-5">
                  <h2 className="font-serif text-xl font-bold text-espresso-900">
                    Step 1: Customer Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Full Name *</label>
                      <Input {...register("customerName")} placeholder="Your full name" />
                      {errors.customerName && <p className="text-xs text-red-600 mt-1">{errors.customerName.message}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Email Address *</label>
                      <Input {...register("customerEmail")} type="email" placeholder="you@company.com" />
                      {errors.customerEmail && <p className="text-xs text-red-600 mt-1">{errors.customerEmail.message}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Mobile Number *</label>
                      <Input {...register("customerPhone")} placeholder="+91 98XXXXXXXX" />
                      {errors.customerPhone && <p className="text-xs text-red-600 mt-1">{errors.customerPhone.message}</p>}
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button type="button" variant="gold" onClick={() => goNext(2)}>
                      Continue to Delivery Address
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 2: Delivery Address */}
              {step === 2 && (
                <div className="coffee-card p-6 sm:p-8 space-y-5">
                  <h2 className="font-serif text-xl font-bold text-espresso-900">
                    Step 2: Delivery Address
                  </h2>

                  {savedAddresses.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-espresso-700">Saved Addresses</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {savedAddresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => {
                              setValue("shippingAddress", `${addr.addressLine1}${addr.addressLine2 ? `, ${addr.addressLine2}` : ""}`);
                              setValue("city", addr.city);
                              setValue("state", addr.state);
                              setValue("pincode", addr.pincode);
                            }}
                            className="text-left p-3 rounded-xl border border-cream-400 hover:border-gold-500 bg-cream-50 text-xs"
                          >
                            <div className="font-bold text-espresso-900">{addr.label}</div>
                            <div className="text-espresso-700 mt-0.5">{addr.addressLine1}, {addr.city} - {addr.pincode}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-3">
                      <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Street Address / Building *</label>
                      <Textarea {...register("shippingAddress")} placeholder="Shop/Office No., Building, Landmark" />
                      {errors.shippingAddress && <p className="text-xs text-red-600 mt-1">{errors.shippingAddress.message}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-espresso-800 block mb-1.5">City *</label>
                      <Input {...register("city")} />
                      {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-espresso-800 block mb-1.5">State *</label>
                      <Input {...register("state")} />
                      {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state.message}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Pincode *</label>
                      <Input {...register("pincode")} maxLength={6} placeholder="400001" />
                      {errors.pincode && <p className="text-xs text-red-600 mt-1">{errors.pincode.message}</p>}
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Delivery / Installation Notes</label>
                      <Input {...register("notes")} placeholder="Optional instructions for installation or delivery timing" />
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => setStep(1)}>Back</Button>
                    <Button type="button" variant="gold" onClick={() => goNext(3)}>Review Order Summary</Button>
                  </div>
                </div>
              )}

              {/* Step 3: Order Summary */}
              {step === 3 && (
                <div className="coffee-card p-6 sm:p-8 space-y-5">
                  <h2 className="font-serif text-xl font-bold text-espresso-900">Step 3: Review Order Summary</h2>
                  <div className="p-4 rounded-xl bg-cream-50 border border-cream-300 text-sm space-y-1">
                    <div className="font-semibold text-espresso-900">{formVals.customerName} • {formVals.customerPhone}</div>
                    <div className="text-espresso-700">{formVals.customerEmail}</div>
                    <div className="text-espresso-700">
                      {formVals.shippingAddress}, {formVals.city}, {formVals.state} - {formVals.pincode}
                    </div>
                  </div>
                  <div className="divide-y divide-cream-200 border border-cream-300 rounded-xl overflow-hidden bg-white">
                    {cart.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between px-4 py-3 text-sm">
                        <div>
                          <div className="font-medium text-espresso-900">{item.productName}</div>
                          <div className="text-xs text-espresso-600">Qty: {item.quantity} × {formatINRDecimal(item.unitPrice)}</div>
                        </div>
                        <div className="font-bold">{formatINRDecimal(item.lineTotal)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => setStep(2)}>Back</Button>
                    <Button type="button" variant="gold" onClick={() => goNext(4)}>Select Payment Method</Button>
                  </div>
                </div>
              )}

              {/* Step 4: Payment Method & Place Order */}
              {step === 4 && (
                <div className="coffee-card p-6 sm:p-8 space-y-5">
                  <h2 className="font-serif text-xl font-bold text-espresso-900">Step 4: Payment Method</h2>
                  <div className="space-y-3">
                    {settings.codEnabled && (
                      <label className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer ${paymentMethod === "COD" ? "border-gold-500 bg-gold-500/5" : "border-cream-300"}`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === "COD"}
                          onChange={() => setPaymentMethod("COD")}
                          className="mt-1"
                        />
                        <div>
                          <div className="font-semibold text-sm text-espresso-900 flex items-center gap-2">
                            <Truck className="w-4 h-4 text-gold-600" /> Cash on Delivery (COD)
                          </div>
                          <p className="text-xs text-espresso-600 mt-0.5">Pay upon delivery or installation inspection.</p>
                        </div>
                      </label>
                    )}

                    <label className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer ${paymentMethod === "Razorpay" ? "border-gold-500 bg-gold-500/5" : "border-cream-300"}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "Razorpay"}
                        onChange={() => setPaymentMethod("Razorpay")}
                        className="mt-1"
                      />
                      <div>
                        <div className="font-semibold text-sm text-espresso-900 flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-gold-600" /> Online Payment (Razorpay Integration-Ready)
                        </div>
                        <p className="text-xs text-espresso-600 mt-0.5">
                          {settings.razorpayConfigured
                            ? "UPI, Cards, Netbanking verified via Razorpay."
                            : "Integration-ready: Order will remain Pending Payment until Razorpay API keys & signature verification are active."}
                        </p>
                      </div>
                    </label>

                    <label className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer ${paymentMethod === "QuoteRequest" ? "border-gold-500 bg-gold-500/5" : "border-cream-300"}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "QuoteRequest"}
                        onChange={() => setPaymentMethod("QuoteRequest")}
                        className="mt-1"
                      />
                      <div>
                        <div className="font-semibold text-sm text-espresso-900 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gold-600" /> B2B Enquiry / Request a Quote
                        </div>
                        <p className="text-xs text-espresso-600 mt-0.5">
                          Submit selected products as a formal commercial quotation request for GST billing.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button type="button" variant="outline" onClick={() => setStep(3)}>Back</Button>
                    <Button type="submit" variant="gold" size="lg" disabled={placing}>
                      {placing ? "Placing Order..." : "Place Order"}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Totals Sidebar */}
            <div className="lg:col-span-4">
              <div className="coffee-card p-6 space-y-3 sticky top-24 text-sm">
                <h3 className="font-serif text-lg font-bold text-espresso-900">Totals</h3>
                <div className="flex justify-between text-espresso-700">
                  <span>Subtotal ({cart.totalItems} items)</span>
                  <span>{formatINRDecimal(cart.subtotal)}</span>
                </div>
                {cart.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{formatINRDecimal(cart.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-espresso-700">
                  <span>GST ({settings.taxPercentage}%)</span>
                  <span>{formatINRDecimal(cart.taxAmount)}</span>
                </div>
                <div className="flex justify-between text-espresso-700">
                  <span>Shipping</span>
                  <span>{cart.shippingCharge === 0 ? "FREE" : formatINRDecimal(cart.shippingCharge)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-espresso-900 border-t border-cream-300 pt-3">
                  <span>Payable Total</span>
                  <span>{formatINRDecimal(cart.grandTotal)}</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </PublicShell>
  );
}
