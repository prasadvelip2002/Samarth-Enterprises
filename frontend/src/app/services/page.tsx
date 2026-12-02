"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, ShieldCheck, Wrench } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { ServiceOffering, ServiceRequest, ServiceType } from "@/types/api";
import { formatINR } from "@/lib/utils";
import { useApp } from "@/context/AppProviders";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Input, Skeleton, Textarea } from "@/components/ui/primitives";

const serviceSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  mobileNumber: z.string().min(8, "Valid mobile number is required"),
  email: z.string().email("Valid email is required"),
  machineBrand: z.string().min(2, "Machine brand is required"),
  machineModel: z.string().min(2, "Machine model is required"),
  serialNumber: z.string().optional(),
  serviceType: z.enum(["Installation", "Maintenance", "Repair", "PreventiveMaintenance", "AMC", "TechnicalSupport"]),
  issueDescription: z.string().min(5, "Please describe the service requirement or issue"),
  address: z.string().min(5, "Service address is required"),
  city: z.string().min(2, "City is required"),
  preferredServiceDate: z.string().optional(),
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

export default function ServicesPage() {
  const { user, settings } = useApp();
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittedTicket, setSubmittedTicket] = useState<ServiceRequest | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      customerName: user?.fullName || "",
      mobileNumber: user?.phone || "",
      email: user?.email || "",
      serviceType: "Maintenance",
      city: "Mumbai",
    },
  });

  useEffect(() => {
    apiRequest<ServiceOffering[]>("/api/services", { skipAuth: true })
      .then(setServices)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (values: ServiceFormValues) => {
    try {
      const res = await apiRequest<ServiceRequest>("/api/services/requests", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          serviceType: values.serviceType as ServiceType,
          preferredServiceDate: values.preferredServiceDate || undefined,
        }),
      });
      setSubmittedTicket(res);
      toast.success(`Service ticket ${res.ticketNumber} created!`);
      reset();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit service request");
    }
  };

  return (
    <PublicShell>
      <section className="bg-espresso-950 text-cream-50 py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <Badge variant="gold">Technical Care & AMC</Badge>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
            Installation, Servicing & Annual Maintenance Contracts
          </h1>
          <p className="text-cream-300 max-w-2xl text-sm sm:text-base">
            Professional coffee equipment installation, breakdown repair, preventive maintenance, and AMC
            programs across {settings.serviceLocations}.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section id="amc" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900">
            Our Technical & AMC Services
          </h2>
          <p className="text-sm text-espresso-600 mt-1">
            Sample starting rates for demonstration — confirm final scope with our service team.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-56 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <div key={s.id} className="coffee-card p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-espresso-900 text-gold-400 flex items-center justify-center">
                      {s.serviceType === "AMC" ? <ShieldCheck className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
                    </div>
                    {s.durationEstimate && <Badge variant="muted">{s.durationEstimate}</Badge>}
                  </div>
                  <h3 className="font-serif text-xl font-bold text-espresso-900">{s.name}</h3>
                  <p className="text-sm text-espresso-600">{s.description}</p>
                </div>
                <div className="pt-3 border-t border-cream-200 flex items-center justify-between">
                  <span className="text-xs text-espresso-700">
                    {s.startingPrice ? `Starts at ${formatINR(s.startingPrice)} (Demo)` : "Custom Quote"}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setValue("serviceType", s.serviceType);
                      document.getElementById("service-request-form")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Book Service
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Service Request Form */}
      <section id="service-request-form" className="bg-cream-200/70 py-14 border-t border-cream-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="coffee-card p-6 sm:p-10 space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-bold text-espresso-900">Raise a Service or AMC Request</h2>
              <p className="text-xs text-espresso-600 mt-1">
                Every request generates a tracked service ticket managed by our technical team.
              </p>
            </div>

            {submittedTicket ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <h3 className="font-serif text-xl font-bold text-espresso-900">
                  Ticket {submittedTicket.ticketNumber} Registered
                </h3>
                <p className="text-sm text-espresso-700">
                  Our service coordinator will assign a technician for your {submittedTicket.machineBrand}{" "}
                  {submittedTicket.machineModel}.
                </p>
                <Button variant="outline" onClick={() => setSubmittedTicket(null)}>
                  Submit Another Ticket
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Customer Name *</label>
                  <Input {...register("customerName")} />
                  {errors.customerName && <p className="text-xs text-red-600 mt-1">{errors.customerName.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Mobile Number *</label>
                  <Input {...register("mobileNumber")} />
                  {errors.mobileNumber && <p className="text-xs text-red-600 mt-1">{errors.mobileNumber.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Email *</label>
                  <Input type="email" {...register("email")} />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Service Type *</label>
                  <select
                    {...register("serviceType")}
                    className="w-full h-10 rounded-xl border border-cream-400 bg-white px-3 text-sm"
                  >
                    <option value="Installation">Machine Installation</option>
                    <option value="Maintenance">Machine Maintenance</option>
                    <option value="Repair">Machine Repair</option>
                    <option value="PreventiveMaintenance">Preventive Maintenance</option>
                    <option value="AMC">Annual Maintenance Contract (AMC)</option>
                    <option value="TechnicalSupport">Technical Support</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Machine Brand *</label>
                  <Input {...register("machineBrand")} placeholder="e.g. Bosch, Casadio, Godrej Ecostar" />
                  {errors.machineBrand && <p className="text-xs text-red-600 mt-1">{errors.machineBrand.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Machine Model *</label>
                  <Input {...register("machineModel")} placeholder="e.g. Vero Café" />
                  {errors.machineModel && <p className="text-xs text-red-600 mt-1">{errors.machineModel.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Serial Number (Optional)</label>
                  <Input {...register("serialNumber")} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Preferred Service Date</label>
                  <Input type="date" {...register("preferredServiceDate")} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">City *</label>
                  <Input {...register("city")} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Service Address *</label>
                  <Input {...register("address")} placeholder="Office / Café address" />
                  {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Issue Description / Scope *</label>
                  <Textarea {...register("issueDescription")} placeholder="Describe error code, leakage, descaling, or AMC enquiry..." />
                  {errors.issueDescription && <p className="text-xs text-red-600 mt-1">{errors.issueDescription.message}</p>}
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <Button type="submit" variant="gold" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit Service Request"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
