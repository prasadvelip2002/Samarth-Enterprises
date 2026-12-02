"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";
import { WebsiteContent } from "@/types/api";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Skeleton } from "@/components/ui/primitives";

const SLUG_TO_KEY: Record<string, string> = {
  "privacy-policy": "privacy_policy",
  "terms-conditions": "terms_conditions",
  "refund-policy": "refund_policy",
  "shipping-policy": "shipping_policy",
};

export default function PolicyPage() {
  const params = useParams();
  const slug = String(params.slug || "privacy-policy");
  const key = SLUG_TO_KEY[slug] || "privacy_policy";

  const [item, setItem] = useState<WebsiteContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<WebsiteContent[]>("/api/content", { skipAuth: true })
      .then((list) => setItem(list.find((c) => c.sectionKey === key) || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [key]);

  return (
    <PublicShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <div className="coffee-card p-8 sm:p-12 space-y-5">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <>
              <Badge variant="gold">Editable Policy Page (Admin CMS)</Badge>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900">
                {item?.title || "Company Policy"}
              </h1>
              {item?.subtitle && (
                <p className="text-sm text-espresso-600 font-medium">{item.subtitle}</p>
              )}
              <div className="prose prose-sm max-w-none text-espresso-700 leading-relaxed whitespace-pre-line pt-2 border-t border-cream-300">
                {item?.content || "Policy details can be configured from the Website Content section of the Admin Panel."}
              </div>
            </>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
