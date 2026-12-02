"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Coffee,
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ShieldCheck,
  Phone,
} from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { Input, Button } from "@/components/ui/primitives";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Coffee Machines", href: "/coffee-machines" },
  { label: "Coffee Beans", href: "/coffee-beans" },
  { label: "Premixes", href: "/premixes" },
  { label: "Rentals", href: "/rentals" },
  { label: "Services", href: "/services" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const { user, isAdminStaff, cart, setCartOpen, wishlist, settings } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      {/* Top Info Strip */}
      <div className="bg-espresso-950 text-cream-200 text-xs py-2 px-4 hidden md:block border-b border-espresso-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-gold-400 font-medium">{settings.tagline}</span>
            <span className="text-cream-400/70">•</span>
            <span>Serving {settings.serviceLocations}</span>
          </div>
          <div className="flex items-center gap-5">
            <a href={`tel:${settings.primaryPhone.replace(/\s+/g, "")}`} className="hover:text-gold-400 flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-gold-400" /> {settings.primaryPhone}
            </a>
            <Link href="/white-label" className="hover:text-gold-400 transition-colors">
              White Label Coffee
            </Link>
            {isAdminStaff && (
              <Link href="/admin" className="text-gold-400 font-semibold flex items-center gap-1 hover:underline">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin ERP
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur-md border-b border-cream-300 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-espresso-900 text-gold-400 flex items-center justify-center shadow-sm">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <div className="font-serif text-lg sm:text-xl font-bold text-espresso-900 leading-tight">
                {settings.businessName}
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-gold-600 font-semibold">
                {settings.instagramHandle}
              </div>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3 py-2 text-sm font-medium text-espresso-800 hover:text-gold-600 rounded-lg hover:bg-cream-200/70 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="p-2.5 rounded-xl text-espresso-800 hover:bg-cream-200 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href={user ? "/account" : "/login"}
              aria-label="User Account"
              className="p-2.5 rounded-xl text-espresso-800 hover:bg-cream-200 transition-colors flex items-center gap-1.5"
            >
              <User className="w-5 h-5" />
              <span className="hidden xl:inline text-xs font-medium">
                {user ? user.fullName.split(" ")[0] : "Account"}
              </span>
            </Link>

            <Link
              href="/account?tab=wishlist"
              aria-label="Wishlist"
              className="relative p-2.5 rounded-xl text-espresso-800 hover:bg-cream-200 transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-roast-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              aria-label="Shopping Cart"
              className="relative p-2.5 rounded-xl bg-espresso-900 text-cream-50 hover:bg-espresso-800 transition-colors flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4 text-gold-400" />
              <span className="text-xs font-semibold">{cart?.totalItems ?? 0}</span>
            </button>

            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2.5 rounded-xl text-espresso-900 hover:bg-cream-200"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-out Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-espresso-950/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-cream-50 h-full flex flex-col p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-cream-300">
              <div className="flex items-center gap-2">
                <Coffee className="w-5 h-5 text-gold-600" />
                <span className="font-serif font-bold text-espresso-900">{settings.businessName}</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-cream-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-5 space-y-1 overflow-y-auto">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-espresso-900 hover:bg-cream-200"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/white-label"
                onClick={() => setMobileOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-gold-600 hover:bg-cream-200"
              >
                White Label Coffee
              </Link>
              <Link
                href="/products"
                onClick={() => setMobileOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-espresso-900 hover:bg-cream-200"
              >
                All Products
              </Link>
              {isAdminStaff && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold text-espresso-900 bg-gold-400/20"
                >
                  Admin ERP Dashboard
                </Link>
              )}
            </nav>
            <div className="pt-4 border-t border-cream-300 space-y-2 text-xs text-espresso-700">
              <div>Primary: {settings.primaryPhone}</div>
              <div>Desk: {settings.secondaryPhone}</div>
              <div>{settings.serviceLocations}</div>
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          <div className="fixed inset-0 bg-espresso-950/60 backdrop-blur-xs" onClick={() => setSearchOpen(false)} />
          <form
            onSubmit={handleSearch}
            className="relative z-10 w-full max-w-xl bg-white rounded-2xl p-5 shadow-2xl border border-cream-300"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-serif text-lg font-semibold text-espresso-900">Search Catalogue</span>
              <button type="button" onClick={() => setSearchOpen(false)} className="p-1.5 rounded-lg hover:bg-cream-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-2">
              <Input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Bosch machines, Arabica beans, cappuccino premix..."
              />
              <Button type="submit" variant="gold">
                Search
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
