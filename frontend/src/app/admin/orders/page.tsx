"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Order, OrderStatus, PagedResult, PaymentStatus } from "@/types/api";
import { formatINRDecimal } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

const ORDER_STATUSES: OrderStatus[] = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];
const PAYMENT_STATUSES: PaymentStatus[] = ["Pending", "Paid", "Failed", "Refunded", "QuoteRequested"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const load = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ adminView: "true", pageSize: "50" });
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter) qs.set("status", statusFilter);
      const res = await apiRequest<PagedResult<Order>>(`/api/orders?${qs.toString()}`);
      setOrders(res.items);
    } catch {}
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateOrder = async (orderId: string, orderStatus: OrderStatus, paymentStatus: PaymentStatus) => {
    try {
      await apiRequest(`/api/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ orderStatus, paymentStatus }),
      });
      toast.success("Order updated");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update order");
    }
  };

  return (
    <AdminShell title="Order Management" subtitle="Track orders, update fulfillment & payment statuses">
      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Search order #, customer, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-cream-400 bg-white px-3 text-sm"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="coffee-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-espresso-900">{o.orderNumber}</div>
                <div className="text-xs text-espresso-600">
                  {o.customerName} ({o.customerPhone}) • {o.city}, {o.pincode} • {new Date(o.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-espresso-900">{formatINRDecimal(o.grandTotal)}</div>
                <Badge variant="muted">{o.paymentMethod}</Badge>
              </div>
            </div>

            <div className="text-xs text-espresso-700 bg-cream-50 p-3 rounded-xl border border-cream-200">
              {o.items.map((i) => `${i.productName} × ${i.quantity} (${formatINRDecimal(i.totalPrice)})`).join(" • ")}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold">Order:</span>
                <select
                  value={o.orderStatus}
                  onChange={(e) => updateOrder(o.id, e.target.value as OrderStatus, o.paymentStatus)}
                  className="h-8 rounded-lg border border-cream-400 bg-white px-2"
                >
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold">Payment:</span>
                <select
                  value={o.paymentStatus}
                  onChange={(e) => updateOrder(o.id, o.orderStatus, e.target.value as PaymentStatus)}
                  className="h-8 rounded-lg border border-cream-400 bg-white px-2"
                >
                  {PAYMENT_STATUSES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <Button size="sm" variant="outline" onClick={() => window.print()}>Print Summary</Button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
