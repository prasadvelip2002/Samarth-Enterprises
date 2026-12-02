"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Coffee, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppProviders";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button, Input } from "@/components/ui/primitives";

export default function LoginPage() {
  const { login } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.fullName}`);
      const isStaff = user.roles.some((r) =>
        ["SuperAdmin", "Admin", "SalesManager", "InventoryManager", "ServiceManager"].includes(r)
      );
      router.push(isStaff ? "/admin" : "/account");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicShell>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="coffee-card p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-espresso-900 text-gold-400 flex items-center justify-center mx-auto">
              <Coffee className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-espresso-900">Sign In</h1>
            <p className="text-xs text-espresso-600">Access your Samarth Enterprises orders, rentals, or admin panel</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-espresso-600 absolute left-3 top-3" />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-espresso-800">Password</label>
                <Link href="/forgot-password" className="text-xs text-gold-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-espresso-600 absolute left-3 top-3" />
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <Button type="submit" variant="gold" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* Demo Quick-Fill Helper */}
          <div className="p-3.5 rounded-xl bg-cream-200/70 border border-cream-400 space-y-2 text-xs">
            <div className="font-bold text-espresso-900">Demo Presentation Accounts</div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEmail("customer@samarthenterprises.in");
                  setPassword("Customer@123456");
                }}
              >
                Fill Demo Customer
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEmail("admin@samarthenterprises.in");
                  setPassword("Admin@123456");
                }}
              >
                Fill Demo Admin
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-espresso-600">
            New to Samarth Enterprises?{" "}
            <Link href="/register" className="text-gold-600 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
