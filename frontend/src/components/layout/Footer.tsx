"use client";

import React from "react";
import Link from "next/link";
import { Coffee, Phone, Mail, MapPin, Instagram, MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { buildWhatsAppLink } from "@/lib/utils";

export function Footer() {
  const { settings } = useApp();
  const waHref = buildWhatsAppLink(
    settings.whatsAppNumber,
    "Hello Samarth Enterprises, I would like to know more about your coffee machines and solutions."
  );

  return (
    <footer className="bg-espresso-950 text-cream-200 pt-16 pb-8 border-t border-espresso-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-500 text-espresso-950 flex items-center justify-center">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <div className="font-serif text-xl font-bold text-white">{settings.businessName}</div>
              <div className="text-xs text-gold-400 font-medium">{settings.tagline}</div>
            </div>
          </div>
          <p className="text-sm text-cream-300/80 leading-relaxed max-w-md">
            Complete coffee partner offering commercial and automatic coffee machines, freshly roasted coffee beans,
            vending premixes, flexible machine rentals, white-label coffee branding, installation, and AMC services.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Enquiry
            </a>
            <a
              href={`https://instagram.com/${settings.instagramHandle.replace("@", "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-espresso-800 hover:bg-espresso-700 text-cream-100 text-xs font-semibold transition-colors"
            >
              <Instagram className="w-4 h-4 text-gold-400" /> {settings.instagramHandle}
            </a>
          </div>
        </div>

        {/* Quick Links & Categories */}
        <div>
          <h4 className="font-serif text-base font-semibold text-white mb-4">Product Categories</h4>
          <ul className="space-y-2.5 text-sm text-cream-300/80">
            <li><Link href="/coffee-machines" className="hover:text-gold-400 transition-colors">Coffee Machines</Link></li>
            <li><Link href="/coffee-beans" className="hover:text-gold-400 transition-colors">Coffee Beans</Link></li>
            <li><Link href="/premixes" className="hover:text-gold-400 transition-colors">Coffee Premixes</Link></li>
            <li><Link href="/accessories" className="hover:text-gold-400 transition-colors">Barista Accessories</Link></li>
            <li><Link href="/white-label-products" className="hover:text-gold-400 transition-colors">White Label Products</Link></li>
          </ul>
        </div>

        {/* Services & Quick Links */}
        <div>
          <h4 className="font-serif text-base font-semibold text-white mb-4">Solutions & Services</h4>
          <ul className="space-y-2.5 text-sm text-cream-300/80">
            <li><Link href="/rentals" className="hover:text-gold-400 transition-colors">Machine Rentals</Link></li>
            <li><Link href="/services" className="hover:text-gold-400 transition-colors">Installation & Servicing</Link></li>
            <li><Link href="/services#amc" className="hover:text-gold-400 transition-colors">AMC Contracts</Link></li>
            <li><Link href="/white-label" className="hover:text-gold-400 transition-colors">White Label Branding</Link></li>
            <li><Link href="/about" className="hover:text-gold-400 transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-gold-400 transition-colors">Contact Us</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="font-serif text-base font-semibold text-white mb-4">Contact Details</h4>
          <ul className="space-y-3 text-sm text-cream-300/85">
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-cream-400/60">Primary Contact</div>
                <a href={`tel:${settings.primaryPhone.replace(/\s+/g, "")}`} className="hover:text-gold-400 font-medium">
                  {settings.primaryPhone}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-cream-400/60">Sales / Enquiry Desk</div>
                <a href={`tel:${settings.secondaryPhone.replace(/\s+/g, "")}`} className="hover:text-gold-400 font-medium">
                  {settings.secondaryPhone}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
              <a href={`mailto:${settings.email}`} className="hover:text-gold-400 break-all">
                {settings.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Policy Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 pt-6 border-t border-espresso-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-400/70">
        <div>
          © {new Date().getFullYear()} {settings.businessName}. Demo Platform — Sample prices & listings editable via Admin CMS.
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/policies/privacy-policy" className="hover:text-gold-400">Privacy Policy</Link>
          <Link href="/policies/terms-conditions" className="hover:text-gold-400">Terms & Conditions</Link>
          <Link href="/policies/refund-policy" className="hover:text-gold-400">Refund Policy</Link>
          <Link href="/policies/shipping-policy" className="hover:text-gold-400">Shipping Policy</Link>
        </div>
      </div>
    </footer>
  );
}
