"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Coupon } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState({
    code: "",
    description: "",
    discountType: "Percentage" as "Percentage" | "Fixed",
    discountValue: 10,
    minimumOrderAmount: 1000,
    maxDiscountAmount: 2000,
    usageLimit: 100,
    isActive: true,
  });

  const load = () => {
    apiRequest<Coupon[]>("/api/coupons?activeOnly=false").then(setCoupons).catch(() => {});
  };
  useEffect(load, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/coupons", { method: "POST", body: JSON.stringify(form) });
      toast.success("Coupon created");
      setForm({ ...form, code: "", description: "" });
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save coupon");
    }
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/api/coupons/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <AdminShell title="Coupons & Discounts" subtitle="Create promotional discount codes for checkout">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-4 coffee-card p-6 space-y-3 h-fit">
          <h2 className="font-serif text-lg font-bold">Add Coupon</h2>
          <Input placeholder="CODE (e.g. BREW15)" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
          <Input placeholder="Description" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value as "Percentage" | "Fixed" })}
            className="w-full h-10 rounded-xl border border-cream-400 px-3 text-sm"
          >
            <option value="Percentage">Percentage (%)</option>
            <option value="Fixed">Fixed Amount (₹)</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" placeholder="Value" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} />
            <Input type="number" placeholder="Min Order ₹" value={form.minimumOrderAmount} onChange={(e) => setForm({ ...form, minimumOrderAmount: Number(e.target.value) })} />
          </div>
          <Button type="submit" variant="gold" className="w-full"><Plus className="w-4 h-4" /> Save Coupon</Button>
        </form>

        <div className="lg:col-span-8 coffee-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-cream-200/70 text-xs uppercase">
              <tr><th className="p-4">Code</th><th className="p-4">Discount</th><th className="p-4">Used / Limit</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-bold">{c.code}<div className="text-xs font-normal text-espresso-600">{c.description}</div></td>
                  <td className="p-4">{c.discountType === "Percentage" ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                  <td className="p-4 text-xs">{c.usedCount} / {c.usageLimit}</td>
                  <td className="p-4"><Badge variant={c.isActive ? "success" : "muted"}>{c.isActive ? "Active" : "Inactive"}</Badge></td>
                  <td className="p-4 text-right"><Button size="sm" variant="destructive" onClick={() => handleDelete(c.id)}><Trash2 className="w-3.5 h-3.5" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
