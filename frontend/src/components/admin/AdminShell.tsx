"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  Boxes,
  CalendarClock,
  Coffee,
  CreditCard,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  PhoneCall,
  Settings,
  Shield,
  ShoppingCart,
  Sparkles,
  Store,
  TicketPercent,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { apiRequest } from "@/lib/api-client";
import { Button } from "@/components/ui/primitives";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Brands", href: "/admin/brands", icon: Award },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Rentals", href: "/admin/rentals", icon: CalendarClock },
  { label: "Service Requests", href: "/admin/services", icon: Wrench },
  { label: "AMC Management", href: "/admin/amc", icon: Shield },
  { label: "White Label Enquiries", href: "/admin/white-label", icon: Sparkles },
  { label: "General Enquiries", href: "/admin/enquiries", icon: Inbox },
  { label: "Coupons & Discounts", href: "/admin/coupons", icon: TicketPercent },
  { label: "Reviews", href: "/admin/reviews", icon: MessageSquareQuote },
  { label: "Website Content", href: "/admin/content", icon: FileText },
  { label: "Banners", href: "/admin/banners", icon: ImageIcon },
  { label: "Contact Information", href: "/admin/contact-info", icon: PhoneCall },
  { label: "Reports", href: "/admin/reports", icon: BarChart3 },
  { label: "Users & Roles", href: "/admin/users", icon: Users },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

interface AdminNotification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { user, authLoading, isAdminStaff, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  useEffect(() => {
    if (!authLoading && (!user || !isAdminStaff)) {
      router.push("/login");
    }
  }, [authLoading, user, isAdminStaff, router]);

  useEffect(() => {
    if (isAdminStaff) {
      apiRequest<AdminNotification[]>("/api/admin/dashboard/notifications")
        .then(setNotifications)
        .catch(() => {});
    }
  }, [isAdminStaff, pathname]);

  const markRead = async (id: string) => {
    try {
      await apiRequest(`/api/admin/dashboard/notifications/${id}/read`, { method: "POST" });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch {}
  };

  if (authLoading || !user || !isAdminStaff) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-100 text-espresso-800">
        Verifying admin access...
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const NavList = (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
              active
                ? "bg-gold-500 text-white shadow-sm"
                : "text-cream-300 hover:bg-espresso-800 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-cream-100 text-espresso-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-espresso-950 text-cream-100 flex-col shrink-0 border-r border-espresso-800 sticky top-0 h-screen">
        <div className="px-5 py-4 border-b border-espresso-800 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gold-500 text-espresso-950 flex items-center justify-center">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <div className="font-serif text-sm font-bold text-white">Samarth ERP</div>
            <div className="text-[10px] uppercase tracking-wider text-gold-400">Admin Console</div>
          </div>
        </div>
        {NavList}
        <div className="p-3 border-t border-espresso-800 space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-cream-300 hover:bg-espresso-800"
          >
            <Store className="w-4 h-4" /> View Storefront
          </Link>
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-red-300 hover:bg-espresso-800"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-espresso-950 text-cream-100 flex flex-col h-full">
            <div className="px-4 py-4 border-b border-espresso-800 flex items-center justify-between">
              <span className="font-serif font-bold text-white">Samarth ERP</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1 text-cream-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            {NavList}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-cream-300 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-cream-200"
              aria-label="Open Admin Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-lg sm:text-xl font-bold text-espresso-900 truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-espresso-600 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2.5 rounded-xl border border-cream-300 hover:bg-cream-100"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-espresso-800" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-roast-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="hidden sm:block text-right text-xs">
              <div className="font-semibold text-espresso-900">{user.fullName}</div>
              <div className="text-espresso-600">{user.roles.join(", ")}</div>
            </div>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl border border-cream-300 shadow-xl p-4 z-50 space-y-2 max-h-96 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-cream-200 pb-2">
                  <span className="font-serif font-bold text-sm">Notifications</span>
                  <Button size="sm" variant="ghost" onClick={() => setNotifOpen(false)}>Close</Button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-espresso-600 py-4 text-center">No notifications.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => !n.isRead && markRead(n.id)}
                      className={`p-2.5 rounded-xl text-xs cursor-pointer border ${
                        n.isRead ? "bg-cream-50 border-cream-200" : "bg-gold-500/10 border-gold-400/40"
                      }`}
                    >
                      <div className="font-bold text-espresso-900">{n.title}</div>
                      <div className="text-espresso-700 mt-0.5">{n.message}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
