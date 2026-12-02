"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Rental, RentalRequest, RentalRequestStatus } from "@/types/api";
import { formatINR } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

const STATUSES: RentalRequestStatus[] = ["New", "Contacted", "Approved", "Active", "Completed", "Cancelled"];

export default function AdminRentalsPage() {
  const [machines, setMachines] = useState<Rental[]>([]);
  const [requests, setRequests] = useState<RentalRequest[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = () => {
    Promise.all([
      apiRequest<Rental[]>("/api/rentals?includeUnavailable=true"),
      apiRequest<RentalRequest[]>("/api/rentals/requests?adminView=true"),
    ])
      .then(([m, r]) => {
        setMachines(m);
        setRequests(r);
      })
      .catch(() => {});
  };
  useEffect(load, []);

  const updateStatus = async (id: string, status: RentalRequestStatus) => {
    try {
      await apiRequest(`/api/rentals/requests/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status, internalNotes: notes[id] }),
      });
      toast.success("Rental request updated");
      load();
    } catch {
      toast.error("Failed to update rental request");
    }
  };

  return (
    <AdminShell title="Rentals & Leasing" subtitle="Manage rental fleet and incoming corporate/café rental enquiries">
      <div className="coffee-card p-6 space-y-4">
        <h2 className="font-serif text-lg font-bold">Rental Machines Catalog</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {machines.map((m) => (
            <div key={m.id} className="p-4 rounded-xl border border-cream-300 bg-cream-50 flex justify-between items-center">
              <div>
                <div className="font-semibold text-sm">{m.machineName}</div>
                <div className="text-xs text-espresso-600">
                  Daily: {formatINR(m.dailyRate)} • Weekly: {formatINR(m.weeklyRate)} • Monthly: {formatINR(m.monthlyRate)}
                </div>
              </div>
              <Badge variant={m.isAvailable ? "success" : "danger"}>{m.availableUnits} units</Badge>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold">Rental Enquiries</h2>
        {requests.map((r) => (
          <div key={r.id} className="coffee-card p-5 space-y-3">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-bold">{r.requestNumber} — {r.businessName}</div>
                <div className="text-xs text-espresso-600">
                  {r.customerName} ({r.mobileNumber}, {r.email}) • {r.machineName || "Custom"} • {r.durationCount} {r.rentalDurationType} • {r.installationLocation}, {r.city}
                </div>
              </div>
              <Badge variant="gold">{r.status}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={r.status}
                onChange={(e) => updateStatus(r.id, e.target.value as RentalRequestStatus)}
                className="h-9 rounded-xl border border-cream-400 bg-white px-3 text-xs"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <Input
                placeholder="Internal notes..."
                className="max-w-sm h-9"
                defaultValue={r.internalNotes || ""}
                onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })}
              />
              <Button size="sm" variant="outline" onClick={() => updateStatus(r.id, r.status)}>Save Note</Button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
