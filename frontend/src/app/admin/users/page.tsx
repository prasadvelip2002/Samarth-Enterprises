"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input } from "@/components/ui/primitives";

const ALL_ROLES = ["SuperAdmin", "Admin", "SalesManager", "InventoryManager", "ServiceManager", "Customer"];

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  isActive: boolean;
  roles: string[];
  lastLoginAt?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", role: "SalesManager" });

  const load = () => {
    apiRequest<UserRow[]>("/api/users").then(setUsers).catch(() => {});
  };
  useEffect(load, []);

  const createStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/users", {
        method: "POST",
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          password: form.password,
          roles: [form.role],
        }),
      });
      toast.success("Staff user created");
      setForm({ fullName: "", email: "", phone: "", password: "", role: "SalesManager" });
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Requires SuperAdmin role or valid details");
    }
  };

  const changeRole = async (userId: string, role: string, isActive: boolean) => {
    try {
      await apiRequest(`/api/users/${userId}/roles`, {
        method: "PUT",
        body: JSON.stringify({ roles: [role], isActive }),
      });
      toast.success("Role updated");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Requires SuperAdmin role");
    }
  };

  return (
    <AdminShell title="Users & Role-Based Access" subtitle="Manage Super Admin, Admin, Sales, Inventory, and Service Manager accounts">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={createStaff} className="lg:col-span-4 coffee-card p-6 space-y-3 h-fit">
          <h2 className="font-serif text-lg font-bold">Add Staff User</h2>
          <Input placeholder="Full Name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <Input type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input placeholder="Phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input type="password" placeholder="Password (min 8 chars)" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full h-10 rounded-xl border border-cream-400 px-3 text-sm">
            {ALL_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <Button type="submit" variant="gold" className="w-full"><Plus className="w-4 h-4" /> Create Staff Account</Button>
        </form>

        <div className="lg:col-span-8 coffee-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-cream-200/70 text-xs uppercase">
              <tr><th className="p-4">User</th><th className="p-4">Role</th><th className="p-4">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-4"><div className="font-semibold">{u.fullName}</div><div className="text-xs text-espresso-600">{u.email} • {u.phone}</div></td>
                  <td className="p-4">
                    <select
                      value={u.roles[0] || "Customer"}
                      onChange={(e) => changeRole(u.id, e.target.value, u.isActive)}
                      className="h-8 rounded-lg border border-cream-400 px-2 text-xs"
                    >
                      {ALL_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="p-4">
                    <Badge variant={u.isActive ? "success" : "danger"}>{u.isActive ? "Active" : "Disabled"}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
