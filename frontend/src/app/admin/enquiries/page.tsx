"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Enquiry, EnquiryStatus } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

const STATUSES: EnquiryStatus[] = ["New", "Contacted", "FollowUp", "Converted", "Closed"];

export default function AdminEnquiriesPage() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = () => {
    apiRequest<Enquiry[]>("/api/enquiries").then(setItems).catch(() => {});
  };
  useEffect(load, []);

  const updateItem = async (id: string, status: EnquiryStatus) => {
    try {
      await apiRequest(`/api/enquiries/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status, internalNotes: notes[id] }),
      });
      toast.success("Enquiry updated");
      load();
    } catch {
      toast.error("Failed to update");
    }
  };

  return (
    <AdminShell title="General & Product Enquiries" subtitle="Track lead follow-ups, internal notes, and conversions">
      <div className="space-y-4">
        {items.map((e) => (
          <div key={e.id} className="coffee-card p-5 space-y-3">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-bold">{e.enquiryNumber} — {e.subject}</div>
                <div className="text-xs text-espresso-600">
                  {e.name} {e.companyName ? `(${e.companyName})` : ""} • {e.phone} • {e.email} • {e.city || ""}
                </div>
                <p className="text-xs text-espresso-800 mt-1">{e.message}</p>
              </div>
              <Badge variant="gold">{e.status}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={e.status}
                onChange={(ev) => updateItem(e.id, ev.target.value as EnquiryStatus)}
                className="h-9 rounded-xl border border-cream-400 bg-white px-3 text-xs"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <Input
                placeholder="Internal notes..."
                className="max-w-sm h-9"
                defaultValue={e.internalNotes || ""}
                onChange={(ev) => setNotes({ ...notes, [e.id]: ev.target.value })}
              />
              <Button size="sm" variant="outline" onClick={() => updateItem(e.id, e.status)}>Save Note</Button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
