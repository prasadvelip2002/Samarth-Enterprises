"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button, Input } from "@/components/ui/primitives";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email }),
      });
      setSent(true);
      toast.success("Reset instructions processed.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicShell>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="coffee-card p-8 space-y-5">
          <h1 className="font-serif text-2xl font-bold text-espresso-900">Forgot Password</h1>
          {sent ? (
            <div className="space-y-4 text-sm text-espresso-700">
              <p>If an account exists for <strong>{email}</strong>, a password reset token has been sent.</p>
              <Link href={`/reset-password?email=${encodeURIComponent(email)}`}>
                <Button variant="gold" className="w-full">Enter Reset Token</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
              />
              <Button type="submit" variant="gold" className="w-full" disabled={loading}>
                {loading ? "Sending..." : "Send Reset Instructions"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
