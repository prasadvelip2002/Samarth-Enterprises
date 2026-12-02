"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { formatINRDecimal } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

interface CustomerRow {
  customerId: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  isActive: boolean;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [search, setSearch] = useState("");

  const load = useCallback(() => {
    apiRequest<CustomerRow[]>(`/api/customers?search=${encodeURIComponent(search)}`)
      .then(setCustomers)
      .catch(() => {});
  }, [search]);

  useEffect(load, [load]);

  const toggleStatus = async (customerId: string, isActive: boolean) => {
    try {
      await apiRequest(`/api/customers/${customerId}/status?isActive=${!isActive}`, { method: "PATCH" });
      toast.success("Customer account status updated");
      load();
    } catch {}
  };

  return (
    <AdminShell title="Customer Directory" subtitle="View registered buyers, spending history, and account status">
      <Input
        placeholder="Search by name, email, phone, or company..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      <div className="coffee-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream-200/70 text-xs uppercase">
            <tr><th className="p-4">Customer</th><th className="p-4">Contact</th><th className="p-4">Orders</th><th className="p-4">Total Spent</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {customers.map((c) => (
              <tr key={c.customerId}>
                <td className="p-4"><div className="font-semibold">{c.fullName}</div><div className="text-xs text-espresso-600">{c.companyName || "Individual"}</div></td>
                <td className="p-4 text-xs"><div>{c.email}</div><div className="text-espresso-600">{c.phone}</div></td>
                <td className="p-4">{c.ordersCount}</td>
                <td className="p-4 font-semibold">{formatINRDecimal(c.totalSpent)}</td>
                <td className="p-4"><Badge variant={c.isActive ? "success" : "danger"}>{c.isActive ? "Active" : "Suspended"}</Badge></td>
                <td className="p-4 text-right">
                  <Button size="sm" variant="outline" onClick={() => toggleStatus(c.customerId, c.isActive)}>
                    {c.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
