"use client";

import React, { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Review } from "@/types/api";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button } from "@/components/ui/primitives";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);

  const load = () => {
    apiRequest<Review[]>("/api/reviews").then(setReviews).catch(() => {});
  };
  useEffect(load, []);

  const toggle = async (id: string, isApproved: boolean) => {
    await apiRequest(`/api/reviews/${id}/approval?isApproved=${!isApproved}`, { method: "PATCH" });
    toast.success("Review visibility updated");
    load();
  };

  return (
    <AdminShell title="Product Reviews" subtitle="Moderate customer product ratings and reviews">
      <div className="coffee-card p-6 space-y-4">
        {reviews.length === 0 ? (
          <p className="text-sm text-espresso-600 py-8 text-center">No customer reviews submitted yet.</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="p-4 rounded-xl border border-cream-300 bg-cream-50 flex flex-wrap justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">{r.productName}</span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-gold-600">
                    <Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" /> {r.rating}
                  </span>
                </div>
                <div className="font-semibold text-xs mt-1">{r.title}</div>
                <p className="text-xs text-espresso-700 mt-0.5">{r.comment} — {r.reviewerName}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={r.isApproved ? "success" : "muted"}>{r.isApproved ? "Approved" : "Hidden"}</Badge>
                <Button size="sm" variant="outline" onClick={() => toggle(r.id, r.isApproved)}>
                  {r.isApproved ? "Hide" : "Approve"}
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
