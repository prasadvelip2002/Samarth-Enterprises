"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { InventoryItem } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

interface StockTxn {
  id: string;
  productName: string;
  transactionType: string;
  quantityChange: number;
  previousQuantity: number;
  newQuantity: number;
  notes?: string;
  createdAt: string;
}

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [txns, setTxns] = useState<StockTxn[]>([]);
  const [lowOnly, setLowOnly] = useState(false);
  const [adjustMap, setAdjustMap] = useState<Record<string, number>>({});

  const load = useCallback(async () => {
    try {
      const [inv, tr] = await Promise.all([
        apiRequest<InventoryItem[]>(`/api/inventory?lowStockOnly=${lowOnly}`),
        apiRequest<StockTxn[]>("/api/inventory/transactions"),
      ]);
      setItems(inv);
      setTxns(tr);
    } catch {}
  }, [lowOnly]);

  useEffect(() => {
    load();
  }, [load]);

  const adjustStock = async (productId: string, delta: number) => {
    if (!delta) return;
    try {
      await apiRequest(`/api/inventory/${productId}`, {
        method: "PUT",
        body: JSON.stringify({
          quantityChange: delta,
          transactionType: delta > 0 ? "Restock" : "Adjustment",
          notes: "Manual adjustment via Inventory Console",
        }),
      });
      toast.success("Inventory updated");
      setAdjustMap((prev) => ({ ...prev, [productId]: 0 }));
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update stock");
    }
  };

  return (
    <AdminShell title="Inventory & Stock Control" subtitle="Real-time stock alerts, adjustments, and movement ledger">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Show Low Stock Alerts Only
        </label>
      </div>

      <div className="coffee-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream-200/70 text-xs uppercase">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Available</th>
              <th className="p-4">Alert Threshold</th>
              <th className="p-4">Status</th>
              <th className="p-4">Adjust (+/-)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="p-4 font-semibold">{item.productName}<div className="text-xs text-espresso-600 font-normal">{item.categoryName}</div></td>
                <td className="p-4 text-xs">{item.productSku}</td>
                <td className="p-4 font-bold">{item.availableQuantity}</td>
                <td className="p-4 text-xs">{item.lowStockThreshold}</td>
                <td className="p-4">
                  <Badge variant={item.isLowStock ? "danger" : "success"}>
                    {item.isLowStock ? "Low Stock" : "Healthy"}
                  </Badge>
                </td>
                <td className="p-4 flex items-center gap-2">
                  <Input
                    type="number"
                    className="w-24 h-8"
                    placeholder="+10"
                    value={adjustMap[item.productId] || ""}
                    onChange={(e) => setAdjustMap({ ...adjustMap, [item.productId]: Number(e.target.value) })}
                  />
                  <Button size="sm" variant="gold" onClick={() => adjustStock(item.productId, adjustMap[item.productId] || 0)}>
                    Apply
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="coffee-card p-6 space-y-4">
        <h2 className="font-serif text-lg font-bold">Stock Movement History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-cream-200/70 uppercase">
              <tr><th className="p-3">Date</th><th className="p-3">Product</th><th className="p-3">Type</th><th className="p-3">Change</th><th className="p-3">New Qty</th><th className="p-3">Notes</th></tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {txns.slice(0, 25).map((t) => (
                <tr key={t.id}>
                  <td className="p-3">{new Date(t.createdAt).toLocaleString()}</td>
                  <td className="p-3 font-medium">{t.productName}</td>
                  <td className="p-3"><Badge variant="muted">{t.transactionType}</Badge></td>
                  <td className={`p-3 font-bold ${t.quantityChange >= 0 ? "text-emerald-700" : "text-red-600"}`}>
                    {t.quantityChange >= 0 ? `+${t.quantityChange}` : t.quantityChange}
                  </td>
                  <td className="p-3">{t.newQuantity}</td>
                  <td className="p-3 text-espresso-600">{t.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
