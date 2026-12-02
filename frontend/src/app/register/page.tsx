"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Coffee } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppProviders";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button, Input } from "@/components/ui/primitives";

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(8, "Valid mobile number is required"),
  companyName: z.string().optional(),
  password: z.string().min(8, "Minimum 8 characters required"),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser } = useApp();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    try {
      await registerUser(values);
      toast.success("Account created successfully!");
      router.push("/account");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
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
            <h1 className="font-serif text-2xl font-bold text-espresso-900">Create Account</h1>
            <p className="text-xs text-espresso-600">Track orders, manage rentals, AMC contracts, and wishlist</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Full Name *</label>
              <Input {...register("fullName")} />
              {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Email *</label>
              <Input type="email" {...register("email")} />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Mobile Number *</label>
              <Input {...register("phone")} placeholder="+91 98XXXXXXXX" />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Company / Café Name (Optional)</label>
              <Input {...register("companyName")} />
            </div>
            <div>
              <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Password (min 8 chars) *</label>
              <Input type="password" {...register("password")} />
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
            </div>
            <Button type="submit" variant="gold" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Register"}
            </Button>
          </form>

          <p className="text-center text-xs text-espresso-600">
            Already have an account?{" "}
            <Link href="/login" className="text-gold-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
