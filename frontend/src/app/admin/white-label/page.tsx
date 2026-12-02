"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { EnquiryStatus, WhiteLabelRequest } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

const STATUSES: EnquiryStatus[] = ["New", "Contacted", "FollowUp", "Converted", "Closed"];

export default function AdminWhiteLabelPage() {
  const [items, setItems] = useState<WhiteLabelRequest[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = () => {
    apiRequest<WhiteLabelRequest[]>("/api/white-label").then(setItems).catch(() => {});
  };
  useEffect(load, []);

  const updateItem = async (id: string, status: EnquiryStatus) => {
    try {
      await apiRequest(`/api/white-label/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status, internalNotes: notes[id] }),
      });
      toast.success("White label enquiry updated");
      load();
    } catch {
      toast.error("Failed to update");
    }
  };

  return (
    <AdminShell title="White Label Enquiries" subtitle="Private label coffee quotes and custom packaging leads">
      <div className="space-y-4">
        {items.map((w) => (
          <div key={w.id} className="coffee-card p-5 space-y-3">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <div className="font-bold">{w.requestNumber} — {w.companyName}</div>
                <div className="text-xs text-espresso-600">
                  {w.contactPerson} ({w.mobileNumber}, {w.email}) • {w.productType} • Qty: {w.expectedQuantity}
                </div>
                <div className="text-xs text-espresso-800 mt-1">Packaging: {w.packagingRequirements}</div>
              </div>
              <Badge variant="gold">{w.status}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={w.status}
                onChange={(e) => updateItem(w.id, e.target.value as EnquiryStatus)}
                className="h-9 rounded-xl border border-cream-400 bg-white px-3 text-xs"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <Input
                placeholder="Internal notes..."
                className="max-w-sm h-9"
                defaultValue={w.internalNotes || ""}
                onChange={(e) => setNotes({ ...notes, [w.id]: e.target.value })}
              />
              <Button size="sm" variant="outline" onClick={() => updateItem(w.id, w.status)}>Save Note</Button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
