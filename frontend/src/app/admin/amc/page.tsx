"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { AMCContract, AMCStatus } from "@/types/api";
import { formatINR } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

export default function AdminAmcPage() {
  const [contracts, setContracts] = useState<AMCContract[]>([]);
  const [form, setForm] = useState({
    customerName: "",
    businessName: "",
    contactPhone: "",
    email: "",
    machineBrand: "Bosch",
    machineModel: "",
    serialNumber: "",
    planName: "Comprehensive Annual Maintenance",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
    contractAmount: 12000,
    visitsIncluded: 4,
    visitsCompleted: 0,
    status: "Active" as AMCStatus,
    notes: "",
  });

  const load = () => {
    apiRequest<AMCContract[]>("/api/amc?adminView=true").then(setContracts).catch(() => {});
  };
  useEffect(load, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/amc", { method: "POST", body: JSON.stringify(form) });
      toast.success("AMC contract created");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save AMC");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this AMC contract?")) return;
    await apiRequest(`/api/amc/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <AdminShell title="AMC Management" subtitle="Annual Maintenance Contracts, visit tracking & renewals">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-4 coffee-card p-6 space-y-3 h-fit">
          <h2 className="font-serif text-lg font-bold">New AMC Contract</h2>
          <Input placeholder="Customer Name *" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
          <Input placeholder="Business Name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
          <Input placeholder="Phone *" required value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
          <Input placeholder="Email *" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Brand *" required value={form.machineBrand} onChange={(e) => setForm({ ...form, machineBrand: e.target.value })} />
            <Input placeholder="Model *" required value={form.machineModel} onChange={(e) => setForm({ ...form, machineModel: e.target.value })} />
          </div>
          <Input placeholder="Plan Name" value={form.planName} onChange={(e) => setForm({ ...form, planName: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" placeholder="Amount ₹" value={form.contractAmount} onChange={(e) => setForm({ ...form, contractAmount: Number(e.target.value) })} />
            <Input type="number" placeholder="Visits" value={form.visitsIncluded} onChange={(e) => setForm({ ...form, visitsIncluded: Number(e.target.value) })} />
          </div>
          <Button type="submit" variant="gold" className="w-full"><Plus className="w-4 h-4" /> Create AMC</Button>
        </form>

        <div className="lg:col-span-8 space-y-3">
          {contracts.map((a) => (
            <div key={a.id} className="coffee-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-bold">{a.contractNumber} — {a.businessName || a.customerName}</div>
                <div className="text-xs text-espresso-600">
                  {a.machineBrand} {a.machineModel} • {a.planName} • {formatINR(a.contractAmount)}
                </div>
                <div className="text-xs text-espresso-700 mt-1">
                  Visits: {a.visitsCompleted}/{a.visitsIncluded} • Valid until {new Date(a.endDate).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="success">{a.status}</Badge>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(a.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
