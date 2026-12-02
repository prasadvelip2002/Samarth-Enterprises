"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { useApp } from "@/context/AppProviders";
import { buildWhatsAppLink } from "@/lib/utils";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { settings } = useApp();
  const waHref = buildWhatsAppLink(
    settings.whatsAppNumber,
    "Hello Samarth Enterprises, I am interested in your coffee machines and coffee solutions. Please share more details."
  );

  return (
    <div className="min-h-screen flex flex-col bg-cream-100">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />

      {/* Floating WhatsApp Enquiry Button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Enquiry"
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all text-sm font-semibold"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp Enquiry</span>
      </a>
    </div>
  );
}
