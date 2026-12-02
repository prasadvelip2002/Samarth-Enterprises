"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Brand } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input, Textarea } from "@/components/ui/primitives";

export default function AdminBrandsPage() {
  const [items, setItems] = useState<Brand[]>([]);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState({ name: "", description: "", logoUrl: "", websiteUrl: "", displayOrder: 1, isActive: true });

  const load = () => {
    apiRequest<Brand[]>("/api/brands?includeInactive=true").then(setItems).catch(() => {});
  };
  useEffect(load, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiRequest(`/api/brands/${editing.id}`, { method: "PUT", body: JSON.stringify(form) });
        toast.success("Brand updated");
      } else {
        await apiRequest("/api/brands", { method: "POST", body: JSON.stringify(form) });
        toast.success("Brand created");
      }
      setEditing(null);
      setForm({ name: "", description: "", logoUrl: "", websiteUrl: "", displayOrder: 1, isActive: true });
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this brand?")) return;
    try {
      await apiRequest(`/api/brands/${id}`, { method: "DELETE" });
      toast.success("Brand deleted");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Cannot delete brand");
    }
  };

  return (
    <AdminShell title="Brand Showcase Management" subtitle="Manage Bosch, Vero, Casadio, Godrej Ecostar & custom brands">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-4 coffee-card p-6 space-y-4 h-fit">
          <h2 className="font-serif text-lg font-bold">{editing ? "Edit Brand" : "Add Brand"}</h2>
          <Input placeholder="Brand Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input placeholder="Logo URL (optional)" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} />
          <Input type="number" placeholder="Display Order" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} />
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
          <div className="flex gap-2">
            <Button type="submit" variant="gold" className="flex-1"><Plus className="w-4 h-4" /> {editing ? "Update" : "Create"}</Button>
            {editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>}
          </div>
        </form>

        <div className="lg:col-span-8 coffee-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-cream-200/70 text-xs uppercase">
              <tr><th className="p-4">Brand</th><th className="p-4">Products</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {items.map((b) => (
                <tr key={b.id}>
                  <td className="p-4"><div className="font-semibold">{b.name}</div><div className="text-xs text-espresso-600">{b.description}</div></td>
                  <td className="p-4">{b.productCount}</td>
                  <td className="p-4"><Badge variant={b.isActive ? "success" : "muted"}>{b.isActive ? "Active" : "Inactive"}</Badge></td>
                  <td className="p-4 text-right space-x-2">
                    <Button size="sm" variant="outline" onClick={() => { setEditing(b); setForm({ name: b.name, description: b.description, logoUrl: b.logoUrl || "", websiteUrl: b.websiteUrl || "", displayOrder: b.displayOrder, isActive: b.isActive }); }}><Edit className="w-3.5 h-3.5" /></Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(b.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
