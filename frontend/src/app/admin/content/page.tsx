"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Testimonial, WebsiteContent } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input, Textarea } from "@/components/ui/primitives";

export default function AdminContentPage() {
  const [contents, setContents] = useState<WebsiteContent[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [newTest, setNewTest] = useState({ authorName: "", roleOrBusiness: "", city: "Mumbai", quote: "", rating: 5, isDemo: true, isActive: true, displayOrder: 1 });

  const load = () => {
    Promise.all([
      apiRequest<WebsiteContent[]>("/api/content"),
      apiRequest<Testimonial[]>("/api/testimonials?activeOnly=false"),
    ])
      .then(([c, t]) => {
        setContents(c.filter((x) => x.sectionKey !== "site_settings"));
        setTestimonials(t);
      })
      .catch(() => {});
  };
  useEffect(load, []);

  const saveSection = async (item: WebsiteContent) => {
    try {
      await apiRequest("/api/content", {
        method: "PUT",
        body: JSON.stringify({
          sectionKey: item.sectionKey,
          title: item.title,
          subtitle: item.subtitle,
          content: item.content,
          metadataJson: item.metadataJson,
        }),
      });
      toast.success(`Saved '${item.sectionKey}'`);
    } catch {
      toast.error("Failed to save section");
    }
  };

  const addTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/testimonials", { method: "POST", body: JSON.stringify(newTest) });
      toast.success("Testimonial added");
      setNewTest({ authorName: "", roleOrBusiness: "", city: "Mumbai", quote: "", rating: 5, isDemo: true, isActive: true, displayOrder: 1 });
      load();
    } catch {
      toast.error("Failed to add testimonial");
    }
  };

  const deleteTestimonial = async (id: string) => {
    await apiRequest(`/api/testimonials/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <AdminShell title="Website Content CMS" subtitle="Edit homepage copy, About Us, footer text, policies, and demo testimonials">
      <div className="space-y-6">
        {contents.map((item, idx) => (
          <div key={item.id} className="coffee-card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="gold">{item.sectionKey}</Badge>
              <Button size="sm" variant="gold" onClick={() => saveSection(item)}>Save Changes</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                value={item.title}
                onChange={(e) => {
                  const next = [...contents];
                  next[idx] = { ...item, title: e.target.value };
                  setContents(next);
                }}
                placeholder="Title"
              />
              <Input
                value={item.subtitle || ""}
                onChange={(e) => {
                  const next = [...contents];
                  next[idx] = { ...item, subtitle: e.target.value };
                  setContents(next);
                }}
                placeholder="Subtitle"
              />
            </div>
            <Textarea
              value={item.content}
              onChange={(e) => {
                const next = [...contents];
                next[idx] = { ...item, content: e.target.value };
                setContents(next);
              }}
            />
          </div>
        ))}
      </div>

      {/* Testimonials Manager */}
      <div className="coffee-card p-6 space-y-5">
        <h2 className="font-serif text-xl font-bold">Testimonials Manager</h2>
        <div className="space-y-3">
          {testimonials.map((t) => (
            <div key={t.id} className="p-4 rounded-xl border border-cream-300 bg-cream-50 flex justify-between gap-4">
              <div>
                <div className="font-semibold text-sm">{t.authorName} {t.isDemo && <Badge variant="muted">Demo</Badge>}</div>
                <div className="text-xs text-espresso-600">{t.roleOrBusiness} • {t.city}</div>
                <p className="text-xs text-espresso-800 mt-1 italic">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <Button size="sm" variant="destructive" onClick={() => deleteTestimonial(t.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          ))}
        </div>

        <form onSubmit={addTestimonial} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-cream-300">
          <Input placeholder="Author Name" required value={newTest.authorName} onChange={(e) => setNewTest({ ...newTest, authorName: e.target.value })} />
          <Input placeholder="Role / Business" required value={newTest.roleOrBusiness} onChange={(e) => setNewTest({ ...newTest, roleOrBusiness: e.target.value })} />
          <Input placeholder="City" required value={newTest.city} onChange={(e) => setNewTest({ ...newTest, city: e.target.value })} />
          <Textarea className="sm:col-span-3" placeholder="Testimonial quote..." required value={newTest.quote} onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })} />
          <div className="sm:col-span-3 flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={newTest.isDemo} onChange={(e) => setNewTest({ ...newTest, isDemo: e.target.checked })} /> Mark as Demo Testimonial
            </label>
            <Button type="submit" variant="gold"><Plus className="w-4 h-4" /> Add Testimonial</Button>
          </div>
        </form>
      </div>
    </AdminShell>
  );
}
