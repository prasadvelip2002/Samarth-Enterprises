"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Category } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input, Textarea } from "@/components/ui/primitives";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", description: "", imageUrl: "/images/cat-machines.jpg", displayOrder: 1, isActive: true, showOnHomepage: true });

  const load = () => {
    apiRequest<Category[]>("/api/categories?includeInactive=true").then(setItems).catch(() => {});
  };
  useEffect(load, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiRequest(`/api/categories/${editing.id}`, { method: "PUT", body: JSON.stringify(form) });
        toast.success("Category updated");
      } else {
        await apiRequest("/api/categories", { method: "POST", body: JSON.stringify(form) });
        toast.success("Category created");
      }
      setEditing(null);
      setForm({ name: "", description: "", imageUrl: "/images/cat-machines.jpg", displayOrder: 1, isActive: true, showOnHomepage: true });
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await apiRequest(`/api/categories/${id}`, { method: "DELETE" });
      toast.success("Category deleted");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Cannot delete category");
    }
  };

  return (
    <AdminShell title="Category Management" subtitle="Organize product groups and homepage visibility">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-4 coffee-card p-6 space-y-4 h-fit">
          <h2 className="font-serif text-lg font-bold">{editing ? "Edit Category" : "Add Category"}</h2>
          <Input placeholder="Category Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          <Input type="number" placeholder="Display Order" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} />
          <div className="flex gap-4 text-xs">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.showOnHomepage} onChange={(e) => setForm({ ...form, showOnHomepage: e.target.checked })} /> Show on Homepage</label>
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="gold" className="flex-1"><Plus className="w-4 h-4" /> {editing ? "Update" : "Create"}</Button>
            {editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>}
          </div>
        </form>

        <div className="lg:col-span-8 coffee-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-cream-200/70 text-xs uppercase">
              <tr><th className="p-4">Name</th><th className="p-4">Products</th><th className="p-4">Homepage</th><th className="p-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {items.map((c) => (
                <tr key={c.id}>
                  <td className="p-4"><div className="font-semibold">{c.name}</div><div className="text-xs text-espresso-600">{c.slug}</div></td>
                  <td className="p-4">{c.productCount}</td>
                  <td className="p-4"><Badge variant={c.showOnHomepage ? "gold" : "muted"}>{c.showOnHomepage ? "Shown" : "Hidden"}</Badge></td>
                  <td className="p-4 text-right space-x-2">
                    <Button size="sm" variant="outline" onClick={() => { setEditing(c); setForm({ name: c.name, description: c.description, imageUrl: c.imageUrl || "", displayOrder: c.displayOrder, isActive: c.isActive, showOnHomepage: c.showOnHomepage }); }}><Edit className="w-3.5 h-3.5" /></Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(c.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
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
