"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { useApp } from "@/context/AppProviders";
import { SiteSettings } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

export default function AdminSettingsPage() {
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
      await apiRequest("/api/settings", { method: "PUT", body: JSON.stringify(form) });
      await refreshSettings();
      toast.success("Store settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Platform Settings" subtitle="Checkout rules, GST percentage, shipping thresholds, and payment gateway status">
      {form && (
        <form onSubmit={handleSave} className="coffee-card p-6 sm:p-8 max-w-3xl space-y-6">
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-bold">Checkout, Tax & Shipping</h2>
            <label className="flex items-center gap-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.codEnabled}
                onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
              />
              Enable Cash on Delivery (COD) at Checkout
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold block mb-1">Tax / GST (%)</label>
                <Input type="number" step="0.1" value={form.taxPercentage} onChange={(e) => setForm({ ...form, taxPercentage: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Default Shipping (₹)</label>
                <Input type="number" value={form.defaultShippingCharge} onChange={(e) => setForm({ ...form, defaultShippingCharge: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Free Shipping Above (₹)</label>
                <Input type="number" value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })} />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-cream-50 border border-cream-300 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-espresso-900">Razorpay Payment Gateway</span>
              <Badge variant={form.razorpayConfigured ? "success" : "muted"}>
                {form.razorpayConfigured ? "Configured" : "Integration Ready (Credentials Required)"}
              </Badge>
            </div>
            <p className="text-espresso-600">
              Set <code>Razorpay:KeyId</code> and <code>Razorpay:KeySecret</code> in backend server configuration
              (environment variables or <code>appsettings.Production.json</code>) to activate live online payments.
            </p>
          </div>

          <Button type="submit" variant="gold" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      )}
    </AdminShell>
  );
}
