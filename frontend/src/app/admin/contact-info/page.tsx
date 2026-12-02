"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { useApp } from "@/context/AppProviders";
import { SiteSettings } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button, Input } from "@/components/ui/primitives";

export default function AdminContactInfoPage() {
  const { refreshSettings } = useApp();
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<SiteSettings>("/api/settings").then(setForm).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await apiRequest("/api/settings", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      await refreshSettings();
      toast.success("Contact information updated across storefront and footer!");
    } catch {
      toast.error("Failed to save contact settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Contact Information" subtitle="Configure separate primary/promotional contact numbers, WhatsApp, Instagram, and locations">
      {form && (
        <form onSubmit={handleSave} className="coffee-card p-6 sm:p-8 max-w-3xl space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Business Name</label>
              <Input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Instagram Handle</label>
              <Input value={form.instagramHandle} onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Primary Contact Number (Instagram Profile)</label>
              <Input value={form.primaryPhone} onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Secondary Contact Number (Promotional Creatives)</label>
              <Input value={form.secondaryPhone} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">WhatsApp Number (digits with country code)</label>
              <Input value={form.whatsAppNumber} onChange={(e) => setForm({ ...form, whatsAppNumber: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Business Email</label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold block mb-1">Address</label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold block mb-1">Service Locations</label>
              <Input value={form.serviceLocations} onChange={(e) => setForm({ ...form, serviceLocations: e.target.value })} />
            </div>
          </div>

          <Button type="submit" variant="gold" disabled={saving}>
            {saving ? "Saving..." : "Save Contact Information"}
          </Button>
        </form>
      )}
    </AdminShell>
  );
}
