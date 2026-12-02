"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  Inbox,
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
  Wrench,
} from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { DashboardOverview } from "@/types/api";
import { formatINRDecimal } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Skeleton } from "@/components/ui/primitives";

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<DashboardOverview>("/api/admin/dashboard")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const maxRev = data?.monthlyRevenue.reduce((m, p) => Math.max(m, p.revenue), 1) || 1;
  const maxCat = data?.salesByCategory.reduce((m, c) => Math.max(m, c.revenue), 1) || 1;

  return (
    <AdminShell title="Dashboard Overview" subtitle="Live metrics aggregated from PostgreSQL via ASP.NET Core API">
      {loading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Revenue", value: formatINRDecimal(data.totalRevenue), icon: IndianRupee, href: "/admin/orders" },
              { label: "Total Orders", value: data.totalOrders, icon: ShoppingCart, href: "/admin/orders" },
              { label: "Total Customers", value: data.totalCustomers, icon: Users, href: "/admin/customers" },
              { label: "Active Products", value: data.totalProducts, icon: Package, href: "/admin/products" },
              { label: "Pending Orders", value: data.pendingOrders, icon: AlertTriangle, href: "/admin/orders" },
              { label: "Active Rentals", value: data.activeRentals, icon: CalendarClock, href: "/admin/rentals" },
              { label: "Pending Services", value: data.pendingServiceRequests, icon: Wrench, href: "/admin/services" },
              { label: "New Enquiries", value: data.newEnquiries, icon: Inbox, href: "/admin/enquiries" },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Link key={kpi.label} href={kpi.href} className="coffee-card p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-espresso-600">{kpi.label}</div>
                    <div className="text-2xl font-bold text-espresso-900 mt-1">{kpi.value}</div>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-espresso-900 text-gold-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                </Link>
              );
            })}
          </div>

          {data.lowStockProductsCount > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-amber-900 font-medium">
                <AlertTriangle className="w-5 h-5 text-amber-700" />
                {data.lowStockProductsCount} product(s) are at or below low-stock threshold.
              </div>
              <Link href="/admin/inventory" className="text-xs font-bold text-amber-900 underline">
                Manage Inventory
              </Link>
            </div>
          )}

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Revenue Bar Chart */}
            <div className="coffee-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold">Monthly Revenue</h2>
                <Badge variant="gold">Last 6 Months</Badge>
              </div>
              <div className="h-52 flex items-end gap-3 pt-4">
                {data.monthlyRevenue.map((pt) => {
                  const pct = Math.max(6, Math.round((pt.revenue / maxRev) * 100));
                  return (
                    <div key={pt.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div className="text-[10px] font-semibold text-espresso-700">
                        {pt.revenue > 0 ? `₹${Math.round(pt.revenue / 1000)}k` : "₹0"}
                      </div>
                      <div
                        className="w-full max-w-[42px] rounded-t-lg bg-gradient-to-t from-espresso-900 to-gold-500 transition-all"
                        style={{ height: `${pct}%` }}
                        title={`${pt.month}: ${formatINRDecimal(pt.revenue)} (${pt.ordersCount} orders)`}
                      />
                      <div className="text-[10px] text-espresso-600 text-center">{pt.month.split(" ")[0]}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Orders Overview */}
            <div className="coffee-card p-6 space-y-4">
              <h2 className="font-serif text-lg font-bold">Orders Overview</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {data.ordersOverview.map((s) => (
                  <div key={s.status} className="p-4 rounded-xl bg-cream-50 border border-cream-300">
                    <div className="text-xs text-espresso-600 font-medium">{s.status}</div>
                    <div className="text-2xl font-bold text-espresso-900 mt-1">{s.count}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top-Selling Products */}
            <div className="coffee-card p-6 space-y-4">
              <h2 className="font-serif text-lg font-bold">Top-Selling Products</h2>
              {data.topSellingProducts.length === 0 ? (
                <p className="text-sm text-espresso-600">No sales recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.topSellingProducts.map((tp) => (
                    <div key={tp.productId} className="flex items-center justify-between text-sm border-b border-cream-200 pb-2">
                      <div>
                        <div className="font-semibold text-espresso-900">{tp.productName}</div>
                        <div className="text-xs text-espresso-600">{tp.unitsSold} units sold</div>
                      </div>
                      <div className="font-bold text-espresso-900">{formatINRDecimal(tp.revenue)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sales by Category */}
            <div className="coffee-card p-6 space-y-4">
              <h2 className="font-serif text-lg font-bold">Sales by Category</h2>
              {data.salesByCategory.length === 0 ? (
                <p className="text-sm text-espresso-600">No category sales data yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.salesByCategory.map((cat) => {
                    const pct = Math.max(5, Math.round((cat.revenue / maxCat) * 100));
                    return (
                      <div key={cat.categoryName} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{cat.categoryName} ({cat.unitsSold} units)</span>
                          <span>{formatINRDecimal(cat.revenue)}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-cream-200 overflow-hidden">
                          <div className="h-full bg-gold-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
