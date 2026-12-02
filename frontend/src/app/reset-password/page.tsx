"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button, Input } from "@/components/ui/primitives";

function ResetPasswordInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState(params.get("email") || "");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest("/api/auth/reset-password", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email, token, newPassword }),
      });
      toast.success("Password updated! Please sign in.");
      router.push("/login");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="coffee-card p-8 space-y-5">
        <h1 className="font-serif text-2xl font-bold text-espresso-900">Reset Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <Input required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Reset Token" />
          <Input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password (min 8 chars)" />
          <Button type="submit" variant="gold" className="w-full" disabled={loading}>
            {loading ? "Updating..." : "Reset Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
        <ResetPasswordInner />
      </Suspense>
    </PublicShell>
  );
}
