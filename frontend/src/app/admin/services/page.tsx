"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { ServiceRequest, ServiceRequestStatus } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

const STATUSES: ServiceRequestStatus[] = ["New", "Assigned", "InProgress", "Completed", "Cancelled"];

export default function AdminServicesPage() {
  const [tickets, setTickets] = useState<ServiceRequest[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = () => {
    apiRequest<ServiceRequest[]>("/api/services/requests?adminView=true").then(setTickets).catch(() => {});
  };
  useEffect(load, []);

  const updateTicket = async (id: string, status: ServiceRequestStatus) => {
    try {
      await apiRequest(`/api/services/requests/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status, internalNotes: notes[id] }),
      });
      toast.success("Service ticket updated");
      load();
    } catch {
      toast.error("Update failed");
    }
  };

  return (
    <AdminShell title="Service & Maintenance Requests" subtitle="Manage installations, breakdown repairs, and preventive visits">
      <div className="space-y-4">
        {tickets.map((t) => (
          <div key={t.id} className="coffee-card p-5 space-y-3">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-bold">{t.ticketNumber} — {t.machineBrand} {t.machineModel}</div>
                <div className="text-xs text-espresso-600">
                  {t.customerName} ({t.mobileNumber}) • {t.serviceType} • {t.address}, {t.city}
                </div>
                <p className="text-xs text-espresso-800 mt-1">{t.issueDescription}</p>
              </div>
              <Badge variant="gold">{t.status}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={t.status}
                onChange={(e) => updateTicket(t.id, e.target.value as ServiceRequestStatus)}
                className="h-9 rounded-xl border border-cream-400 bg-white px-3 text-xs"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <Input
                placeholder="Technician assignment / notes..."
                className="max-w-sm h-9"
                defaultValue={t.internalNotes || ""}
                onChange={(e) => setNotes({ ...notes, [t.id]: e.target.value })}
              />
              <Button size="sm" variant="outline" onClick={() => updateTicket(t.id, t.status)}>Save Note</Button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
