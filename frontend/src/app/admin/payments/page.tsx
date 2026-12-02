"use client";

import React, { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { Order, PagedResult } from "@/types/api";
import { formatINRDecimal } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/primitives";

export default function AdminPaymentsPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    apiRequest<PagedResult<Order>>("/api/orders?adminView=true&pageSize=100")
      .then((res) => setOrders(res.items))
      .catch(() => {});
  }, []);

  const payments = orders.flatMap((o) =>
    o.payments.map((p) => ({
      ...p,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
    }))
  );

  return (
    <AdminShell title="Payments & Transactions" subtitle="Razorpay verification logs, COD receipts, and quote requests">
      <div className="coffee-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream-200/70 text-xs uppercase">
            <tr><th className="p-4">Order #</th><th className="p-4">Customer</th><th className="p-4">Method</th><th className="p-4">Reference / Razorpay ID</th><th className="p-4">Amount</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="p-4 font-semibold">{p.orderNumber}</td>
                <td className="p-4">{p.customerName}</td>
                <td className="p-4">{p.paymentMethod}</td>
                <td className="p-4 text-xs text-espresso-600">{p.razorpayPaymentId || p.razorpayOrderId || p.transactionId || "—"}</td>
                <td className="p-4 font-bold">{formatINRDecimal(p.amount)}</td>
                <td className="p-4">
                  <Badge variant={p.status === "Paid" ? "success" : p.status === "Failed" ? "danger" : "gold"}>
                    {p.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
