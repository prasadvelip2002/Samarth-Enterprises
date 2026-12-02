"use client";

import React, { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { formatINRDecimal } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button, Input } from "@/components/ui/primitives";

interface ReportSummary {
  fromDate: string;
  toDate: string;
  totalSales: number;
  ordersCount: number;
  cancelledOrdersCount: number;
  newCustomersCount: number;
  rentalsRequestedCount: number;
  serviceTicketsCount: number;
  enquiriesCount: number;
  salesByCategory: { categoryName: string; revenue: number; unitsSold: number }[];
  topProducts: { productName: string; unitsSold: number; revenue: number }[];
}

export default function AdminReportsPage() {
  const [fromDate, setFromDate] = useState(new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState<ReportSummary | null>(null);

  const load = useCallback(() => {
    apiRequest<ReportSummary>(`/api/reports/summary?fromDate=${fromDate}&toDate=${toDate}`)
      .then(setReport)
      .catch(() => {});
  }, [fromDate, toDate]);

  useEffect(load, [load]);

  return (
    <AdminShell title="Business Reports" subtitle="Sales, orders, rentals, and service analytics by date range">
      <div className="coffee-card p-5 flex flex-wrap items-end gap-4">
        <div>
          <label className="text-xs font-semibold block mb-1">From Date</label>
          <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">To Date</label>
          <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        </div>
        <Button variant="gold" onClick={load}>Generate Report</Button>
      </div>

      {report && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Total Sales", val: formatINRDecimal(report.totalSales) },
              { label: "Orders", val: report.ordersCount },
              { label: "Cancelled Orders", val: report.cancelledOrdersCount },
              { label: "New Customers", val: report.newCustomersCount },
              { label: "Rental Enquiries", val: report.rentalsRequestedCount },
              { label: "Service Tickets", val: report.serviceTicketsCount },
              { label: "General Enquiries", val: report.enquiriesCount },
            ].map((s) => (
              <div key={s.label} className="coffee-card p-5">
                <div className="text-xs text-espresso-600">{s.label}</div>
                <div className="text-2xl font-bold text-espresso-900 mt-1">{s.val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="coffee-card p-6 space-y-3">
              <h2 className="font-serif text-lg font-bold">Category Breakdown</h2>
              {report.salesByCategory.map((c) => (
                <div key={c.categoryName} className="flex justify-between text-sm border-b border-cream-200 pb-2">
                  <span>{c.categoryName} ({c.unitsSold} units)</span>
                  <span className="font-bold">{formatINRDecimal(c.revenue)}</span>
                </div>
              ))}
            </div>
            <div className="coffee-card p-6 space-y-3">
              <h2 className="font-serif text-lg font-bold">Top Products in Period</h2>
              {report.topProducts.map((p) => (
                <div key={p.productName} className="flex justify-between text-sm border-b border-cream-200 pb-2">
                  <span>{p.productName} ({p.unitsSold})</span>
                  <span className="font-bold">{formatINRDecimal(p.revenue)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
