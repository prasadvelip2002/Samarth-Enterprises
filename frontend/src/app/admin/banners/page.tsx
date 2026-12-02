"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Banner } from "@/types/api";
import { resolveImageUrl } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    imageUrl: "/images/hero-coffee.jpg",
    ctaText: "Explore Products",
    ctaLink: "/products",
    secondaryCtaText: "Enquire Now",
    secondaryCtaLink: "/contact",
    placement: "Hero" as Banner["placement"],
    displayOrder: 1,
    isActive: true,
  });

  const load = () => {
    apiRequest<Banner[]>("/api/banners?activeOnly=false").then(setBanners).catch(() => {});
  };
  useEffect(load, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await apiRequest<{ url: string }>("/api/uploads/image", { method: "POST", body: fd });
    setForm((p) => ({ ...p, imageUrl: res.url }));
    toast.success("Banner image uploaded");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/banners", { method: "POST", body: JSON.stringify(form) });
      toast.success("Banner created");
      setForm({ ...form, title: "", subtitle: "" });
      load();
    } catch {
      toast.error("Failed to save banner");
    }
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/api/banners/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <AdminShell title="Banners Management" subtitle="Configure homepage hero and promotional banners">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-5 coffee-card p-6 space-y-3 h-fit">
          <h2 className="font-serif text-lg font-bold">Add Banner</h2>
          <Input placeholder="Banner Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
          <div className="flex gap-2 items-center">
            <Input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            <label className="cursor-pointer p-2.5 rounded-xl border border-cream-400 hover:bg-cream-200">
              <Upload className="w-4 h-4" />
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="CTA Text" value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} />
            <Input placeholder="CTA Link" value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} />
          </div>
          <select
            value={form.placement}
            onChange={(e) => setForm({ ...form, placement: e.target.value as Banner["placement"] })}
            className="w-full h-10 rounded-xl border border-cream-400 px-3 text-sm"
          >
            <option value="Hero">Hero</option>
            <option value="Promo">Promo</option>
            <option value="Showcase">Showcase</option>
          </select>
          <Button type="submit" variant="gold" className="w-full"><Plus className="w-4 h-4" /> Save Banner</Button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {banners.map((b) => (
            <div key={b.id} className="coffee-card overflow-hidden flex flex-col sm:flex-row">
              <img src={resolveImageUrl(b.imageUrl)} alt={b.title} className="w-full sm:w-44 h-36 object-cover" />
              <div className="p-4 flex-1 flex justify-between gap-3">
                <div>
                  <Badge variant="gold">{b.placement}</Badge>
                  <h3 className="font-serif font-bold text-lg mt-1">{b.title}</h3>
                  <p className="text-xs text-espresso-600">{b.subtitle}</p>
                </div>
                <Button size="sm" variant="destructive" className="self-start" onClick={() => handleDelete(b.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
