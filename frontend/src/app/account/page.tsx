"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarClock,
  Heart,
  LogOut,
  MapPin,
  Package,
  Printer,
  ShieldCheck,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { useApp } from "@/context/AppProviders";
import {
  Address,
  AMCContract,
  Order,
  PagedResult,
  RentalRequest,
  ServiceRequest,
} from "@/types/api";
import { formatINR, formatINRDecimal, resolveImageUrl } from "@/lib/utils";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

type TabType = "profile" | "addresses" | "orders" | "wishlist" | "rentals" | "services";

function AccountInner() {
  const {
    user,
    authLoading,
    logout,
    refreshProfile,
    wishlist,
    toggleWishlist,
    addToCart,
    isAdminStaff,
  } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTab = (searchParams.get("tab") as TabType) || "orders";
  const [tab, setTab] = useState<TabType>(initialTab);

  // Profile state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [gstNumber, setGstNumber] = useState("");

  // Addresses
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addrForm, setAddrForm] = useState({
    label: "Office",
    fullName: "",
    phone: "",
    addressLine1: "",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "",
    isDefault: true,
  });

  // Orders, Rentals, Services, AMC
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [rentals, setRentals] = useState<RentalRequest[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [amcContracts, setAmcContracts] = useState<AMCContract[]>([]);

  useEffect(() => {
    const qTab = searchParams.get("tab") as TabType | null;
    if (qTab) setTab(qTab);
  }, [searchParams]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone);
    setCompanyName(user.companyName || "");
    setGstNumber(user.gstNumber || "");

    try {
      const [addrs, ords, rnts, srvs, amcs] = await Promise.all([
        apiRequest<Address[]>("/api/auth/addresses"),
        apiRequest<PagedResult<Order>>("/api/orders?pageSize=50"),
        apiRequest<RentalRequest[]>("/api/rentals/requests"),
        apiRequest<ServiceRequest[]>("/api/services/requests"),
        apiRequest<AMCContract[]>("/api/amc"),
      ]);
      setAddresses(addrs);
      setOrders(ords.items);
      setRentals(rnts);
      setServiceRequests(srvs);
      setAmcContracts(amcs);
    } catch {
      // Ignore transient errors
    }
  }, [user]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/auth/profile", {
        method: "PUT",
        body: JSON.stringify({ fullName, phone, companyName, gstNumber }),
      });
      await refreshProfile();
      toast.success("Profile updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/auth/addresses", {
        method: "POST",
        body: JSON.stringify(addrForm),
      });
      toast.success("Address added");
      setAddrForm({ ...addrForm, addressLine1: "", pincode: "" });
      loadAccountData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save address");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await apiRequest(`/api/auth/addresses/${id}`, { method: "DELETE" });
      toast.success("Address removed");
      loadAccountData();
    } catch {}
  };

  const handleCancelOrder = async (orderId: string) => {
    const reason = window.prompt("Please enter a reason for cancellation:");
    if (!reason) return;
    try {
      await apiRequest(`/api/orders/${orderId}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      toast.success("Order cancelled");
      setSelectedOrder(null);
      loadAccountData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Cannot cancel order");
    }
  };

  const printInvoice = (order: Order) => {
    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) return;
    const rows = order.items
      .map(
        (i) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #ddd">${i.productName} (${i.productSku})</td><td style="padding:8px;border-bottom:1px solid #ddd">${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #ddd">₹${i.unitPrice.toFixed(2)}</td><td style="padding:8px;border-bottom:1px solid #ddd">₹${i.totalPrice.toFixed(2)}</td></tr>`
      )
      .join("");
    win.document.write(`
      <html><head><title>Invoice ${order.orderNumber}</title></head>
      <body style="font-family:Arial,sans-serif;padding:32px;color:#1e110b;">
        <h1 style="margin:0;">Samarth Enterprises</h1>
        <p style="margin:4px 0 20px;color:#666;">Your Coffee Partner • Mumbai, Navi Mumbai & Thane</p>
        <hr/>
        <h2>Order Invoice: ${order.orderNumber}</h2>
        <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}<br/>
        <strong>Customer:</strong> ${order.customerName} (${order.customerPhone})<br/>
        <strong>Address:</strong> ${order.shippingAddress}, ${order.city}, ${order.state} - ${order.pincode}<br/>
        <strong>Order Status:</strong> ${order.orderStatus} | <strong>Payment:</strong> ${order.paymentMethod} (${order.paymentStatus})</p>
        <table style="width:100%;border-collapse:collapse;margin-top:20px;">
          <thead><tr style="background:#f5efe6;text-align:left;"><th style="padding:8px;">Item</th><th style="padding:8px;">Qty</th><th style="padding:8px;">Unit Price</th><th style="padding:8px;">Total</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div style="margin-top:20px;text-align:right;">
          <p>Subtotal: ₹${order.subtotal.toFixed(2)}<br/>
          Discount: -₹${order.discountAmount.toFixed(2)}<br/>
          Tax: ₹${order.taxAmount.toFixed(2)}<br/>
          Shipping: ₹${order.shippingCharge.toFixed(2)}<br/>
          <strong>Grand Total: ₹${order.grandTotal.toFixed(2)}</strong></p>
        </div>
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  if (authLoading || !user) {
    return <div className="p-16 text-center text-espresso-700">Loading your account...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-cream-300">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900">
            Welcome, {user.fullName}
          </h1>
          <p className="text-xs text-espresso-600 mt-0.5">
            {user.email} • {user.phone}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {isAdminStaff && (
            <Link href="/admin">
              <Button variant="gold" size="sm">
                <ShieldCheck className="w-4 h-4" /> Open Admin ERP
              </Button>
            </Link>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              logout();
              router.push("/");
            }}
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 space-y-1.5">
          {[
            { id: "orders", label: "Order History", icon: Package },
            { id: "wishlist", label: `Wishlist (${wishlist.length})`, icon: Heart },
            { id: "rentals", label: "Rental Requests", icon: CalendarClock },
            { id: "services", label: "Service & AMC", icon: Wrench },
            { id: "addresses", label: "Saved Addresses", icon: MapPin },
            { id: "profile", label: "Profile Settings", icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as TabType)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  tab === item.id
                    ? "bg-espresso-900 text-white"
                    : "bg-white text-espresso-800 hover:bg-cream-200 border border-cream-300"
                }`}
              >
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
        </aside>

        {/* Tab Content */}
        <div className="lg:col-span-9">
          {tab === "orders" && (
            <div className="coffee-card p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-espresso-900">Your Orders</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-espresso-600 py-8 text-center">No orders placed yet.</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div key={ord.id} className="p-4 rounded-xl border border-cream-300 bg-cream-50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-espresso-900">{ord.orderNumber}</span>
                          <span className="text-xs text-espresso-600 ml-3">
                            {new Date(ord.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="gold">{ord.orderStatus}</Badge>
                          <Badge variant={ord.paymentStatus === "Paid" ? "success" : "muted"}>
                            {ord.paymentMethod}: {ord.paymentStatus}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-xs text-espresso-700">
                        {ord.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-cream-300">
                        <span className="font-bold text-espresso-900">
                          Total: {formatINRDecimal(ord.grandTotal)}
                        </span>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => setSelectedOrder(selectedOrder?.id === ord.id ? null : ord)}>
                            {selectedOrder?.id === ord.id ? "Hide Details" : "Track / Details"}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => printInvoice(ord)}>
                            <Printer className="w-3.5 h-3.5" /> Invoice
                          </Button>
                          {!["Shipped", "Delivered", "Cancelled"].includes(ord.orderStatus) && (
                            <Button size="sm" variant="destructive" onClick={() => handleCancelOrder(ord.id)}>
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>

                      {selectedOrder?.id === ord.id && (
                        <div className="mt-3 p-4 rounded-xl bg-white border border-cream-300 text-xs space-y-2">
                          <div><strong>Shipping to:</strong> {ord.shippingAddress}, {ord.city}, {ord.state} - {ord.pincode}</div>
                          <div><strong>Subtotal:</strong> {formatINRDecimal(ord.subtotal)} | <strong>Tax:</strong> {formatINRDecimal(ord.taxAmount)} | <strong>Shipping:</strong> {formatINRDecimal(ord.shippingCharge)}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "wishlist" && (
            <div className="coffee-card p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-espresso-900">Saved Wishlist</h2>
              {wishlist.length === 0 ? (
                <p className="text-sm text-espresso-600 py-8 text-center">No items in your wishlist yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlist.map((w) => (
                    <div key={w.id} className="p-4 rounded-xl border border-cream-300 flex gap-4 items-center bg-cream-50">
                      <img src={resolveImageUrl(w.imageUrl)} alt={w.productName} className="w-16 h-16 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${w.productSlug}`} className="font-semibold text-sm text-espresso-900 hover:text-gold-600 line-clamp-1">
                          {w.productName}
                        </Link>
                        <div className="text-xs font-bold text-espresso-800 mt-0.5">{formatINR(w.price)}</div>
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" onClick={() => addToCart(w.productId, 1, true)}>Add to Cart</Button>
                          <Button size="sm" variant="outline" onClick={() => toggleWishlist(w.productId)}>Remove</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "rentals" && (
            <div className="coffee-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-espresso-900">Rental Requests</h2>
                <Link href="/rentals"><Button size="sm" variant="gold">New Rental Enquiry</Button></Link>
              </div>
              {rentals.length === 0 ? (
                <p className="text-sm text-espresso-600 py-8 text-center">No rental enquiries found.</p>
              ) : (
                <div className="space-y-3">
                  {rentals.map((r) => (
                    <div key={r.id} className="p-4 rounded-xl border border-cream-300 bg-cream-50 flex flex-wrap justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm">{r.requestNumber} — {r.machineName || "Custom Machine"}</div>
                        <div className="text-xs text-espresso-600">
                          {r.businessName} • {r.durationCount} {r.rentalDurationType} • {r.city}
                        </div>
                      </div>
                      <Badge variant="gold">{r.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "services" && (
            <div className="space-y-6">
              <div className="coffee-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold text-espresso-900">Service Tickets</h2>
                  <Link href="/services"><Button size="sm" variant="gold">Raise Service Request</Button></Link>
                </div>
                {serviceRequests.length === 0 ? (
                  <p className="text-sm text-espresso-600">No service tickets submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {serviceRequests.map((s) => (
                      <div key={s.id} className="p-4 rounded-xl border border-cream-300 bg-cream-50 flex flex-wrap justify-between gap-3">
                        <div>
                          <div className="font-bold text-sm">{s.ticketNumber} — {s.machineBrand} {s.machineModel}</div>
                          <div className="text-xs text-espresso-600">{s.serviceType}: {s.issueDescription}</div>
                        </div>
                        <Badge variant="gold">{s.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="coffee-card p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-espresso-900">AMC Contracts</h2>
                {amcContracts.length === 0 ? (
                  <p className="text-sm text-espresso-600">No active AMC contracts linked to your account.</p>
                ) : (
                  <div className="space-y-3">
                    {amcContracts.map((a) => (
                      <div key={a.id} className="p-4 rounded-xl border border-cream-300 bg-cream-50 flex flex-wrap justify-between gap-3">
                        <div>
                          <div className="font-bold text-sm">{a.contractNumber} — {a.planName}</div>
                          <div className="text-xs text-espresso-600">
                            {a.machineBrand} {a.machineModel} • Visits: {a.visitsCompleted}/{a.visitsIncluded}
                          </div>
                        </div>
                        <Badge variant="success">{a.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "addresses" && (
            <div className="coffee-card p-6 space-y-6">
              <h2 className="font-serif text-xl font-bold text-espresso-900">Saved Addresses</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((a) => (
                  <div key={a.id} className="p-4 rounded-xl border border-cream-300 bg-cream-50 flex justify-between gap-3">
                    <div className="text-xs space-y-1">
                      <div className="font-bold text-sm text-espresso-900">{a.label} {a.isDefault && <Badge variant="gold">Default</Badge>}</div>
                      <div>{a.fullName} • {a.phone}</div>
                      <div className="text-espresso-700">{a.addressLine1}, {a.city}, {a.state} - {a.pincode}</div>
                    </div>
                    <button onClick={() => handleDeleteAddress(a.id)} className="text-red-600 self-start p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="pt-4 border-t border-cream-300 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <h3 className="sm:col-span-2 font-serif text-lg font-semibold">Add New Address</h3>
                <Input placeholder="Label (Home / Office)" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} required />
                <Input placeholder="Recipient Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} required />
                <Input placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} required />
                <Input placeholder="Pincode" maxLength={6} value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} required />
                <Input className="sm:col-span-2" placeholder="Address Line" value={addrForm.addressLine1} onChange={(e) => setAddrForm({ ...addrForm, addressLine1: e.target.value })} required />
                <Input placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} required />
                <Input placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} required />
                <Button type="submit" variant="gold" className="sm:col-span-2">Save Address</Button>
              </form>
            </div>
          )}

          {tab === "profile" && (
            <div className="coffee-card p-6 space-y-5">
              <h2 className="font-serif text-xl font-bold text-espresso-900">Profile Details</h2>
              <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Full Name</label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Phone</label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Company Name</label>
                  <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">GST Number (Optional)</label>
                  <Input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" variant="gold">Save Profile</Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="p-12 text-center">Loading account...</div>}>
        <AccountInner />
      </Suspense>
    </PublicShell>
  );
}
