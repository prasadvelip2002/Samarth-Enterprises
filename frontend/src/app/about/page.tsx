"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Coffee, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { WebsiteContent } from "@/types/api";
import { useApp } from "@/context/AppProviders";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button } from "@/components/ui/primitives";

export default function AboutPage() {
  const { settings } = useApp();
  const [aboutContent, setAboutContent] = useState<WebsiteContent | null>(null);

  useEffect(() => {
    apiRequest<WebsiteContent[]>("/api/content", { skipAuth: true })
      .then((list) => setAboutContent(list.find((c) => c.sectionKey === "about_us") || null))
      .catch(() => {});
  }, []);

  return (
    <PublicShell>
      <section className="bg-espresso-950 text-cream-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <Badge variant="gold">{settings.businessName} • {settings.instagramHandle}</Badge>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
            {aboutContent?.title || "About Samarth Enterprises"}
          </h1>
          <p className="text-cream-300 max-w-2xl">
            {aboutContent?.subtitle || "Your Coffee Partner Across Mumbai, Navi Mumbai & Thane"}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-serif text-3xl font-bold text-espresso-900">
            Complete Coffee Solutions for Homes, Offices & Cafés
          </h2>
          <p className="text-espresso-700 leading-relaxed">
            {aboutContent?.content ||
              "Samarth Enterprises delivers complete coffee ecosystems for homes, corporate offices, cafés, hotels, and restaurants across Mumbai, Navi Mumbai, and Thane."}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {[
              { icon: Coffee, label: "Machines, Beans & Premixes" },
              { icon: Wrench, label: "Installation & Servicing" },
              { icon: ShieldCheck, label: "Annual Maintenance Contracts" },
              { icon: MapPin, label: settings.serviceLocations },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-cream-300 text-sm font-medium text-espresso-900">
                  <Icon className="w-5 h-5 text-gold-600 shrink-0" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/products"><Button variant="gold">Explore Catalogue</Button></Link>
            <Link href="/contact"><Button variant="outline">Contact Our Team</Button></Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <img
            src="/images/cat-cafe.jpg"
            alt="Samarth Enterprises Coffee Bar"
            className="rounded-3xl w-full h-96 object-cover shadow-lg border border-cream-300"
          />
        </div>
      </section>
    </PublicShell>
  );
}
