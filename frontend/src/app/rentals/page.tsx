"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarClock, CheckCircle2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Rental, RentalDurationType, RentalRequest } from "@/types/api";
import { buildWhatsAppLink, formatINR, resolveImageUrl } from "@/lib/utils";
import { useApp } from "@/context/AppProviders";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Input, Skeleton, Textarea } from "@/components/ui/primitives";

const rentalSchema = z.object({
  rentalId: z.string().optional(),
  customerName: z.string().min(2, "Contact person name is required"),
  businessName: z.string().min(2, "Business or company name is required"),
  mobileNumber: z.string().min(8, "Valid mobile number is required"),
  email: z.string().email("Valid email is required"),
  rentalDurationType: z.enum(["Daily", "Weekly", "Monthly", "Custom"]),
  durationCount: z.coerce.number().min(1, "Duration must be at least 1"),
  startDate: z.string().optional(),
  installationLocation: z.string().min(3, "Installation address is required"),
  city: z.string().min(2, "City is required"),
  notes: z.string().optional(),
});

type RentalFormValues = z.infer<typeof rentalSchema>;

export default function RentalsPage() {
  const { user, settings } = useApp();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRental, setSelectedRental] = useState<Rental | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<RentalRequest | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RentalFormValues>({
    resolver: zodResolver(rentalSchema),
    defaultValues: {
      customerName: user?.fullName || "",
      businessName: user?.companyName || "",
      mobileNumber: user?.phone || "",
      email: user?.email || "",
      rentalDurationType: "Monthly",
      durationCount: 6,
      city: "Mumbai",
    },
  });

  useEffect(() => {
    apiRequest<Rental[]>("/api/rentals", { skipAuth: true })
      .then((data) => {
        setRentals(data);
        if (data[0]) {
          setSelectedRental(data[0]);
          setValue("rentalId", data[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [setValue]);

  const handleSelectMachine = (rental: Rental) => {
    setSelectedRental(rental);
    setValue("rentalId", rental.id);
    document.getElementById("rental-request")?.scrollIntoView({ behavior: "smooth" });
  };

  const onSubmit = async (values: RentalFormValues) => {
    try {
      const res = await apiRequest<RentalRequest>("/api/rentals/requests", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          rentalDurationType: values.rentalDurationType as RentalDurationType,
          startDate: values.startDate || undefined,
        }),
      });
      setSubmittedRequest(res);
      toast.success(`Rental request ${res.requestNumber} submitted!`);
      reset();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit rental request");
    }
  };

  return (
    <PublicShell>
      {/* Hero */}
      <section className="bg-espresso-950 text-cream-50 py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <Badge variant="gold">Commercial Coffee Machine Leasing</Badge>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
            Premium Coffee Machines. Flexible Rental Solutions.
          </h1>
          <p className="text-cream-300 max-w-2xl text-sm sm:text-base">
            Daily, weekly, monthly, and custom rental programs for offices, cafés, hotels, restaurants,
            and commercial events across {settings.serviceLocations}.
          </p>
        </div>
      </section>

      {/* Rental Machine Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900">
              Available Rental Machines (Demo Rates)
            </h2>
            <p className="text-sm text-espresso-600 mt-1">
              Select a machine below to prefill your rental enquiry.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-80 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rentals.map((r) => (
              <div
                key={r.id}
                className={`coffee-card overflow-hidden flex flex-col sm:flex-row ${
                  selectedRental?.id === r.id ? "ring-2 ring-gold-500" : ""
                }`}
              >
                <div className="sm:w-52 h-56 sm:h-auto bg-cream-200 shrink-0">
                  <img
                    src={resolveImageUrl(r.imageUrl)}
                    alt={r.machineName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-gold-600">
                        {r.brandName || r.categoryName}
                      </span>
                      <Badge variant={r.isAvailable ? "success" : "danger"}>
                        {r.isAvailable ? "Available" : "Booked"}
                      </Badge>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-espresso-900">{r.machineName}</h3>
                    <p className="text-xs text-espresso-600 mt-1.5">{r.description}</p>
                    <p className="text-xs text-espresso-800 font-medium mt-2">{r.features}</p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-cream-200">
                    <div className="grid grid-cols-3 gap-2 text-center bg-cream-50 p-2.5 rounded-xl border border-cream-300">
                      <div>
                        <div className="text-[10px] uppercase text-espresso-600">Daily</div>
                        <div className="text-xs font-bold text-espresso-900">{formatINR(r.dailyRate)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-espresso-600">Weekly</div>
                        <div className="text-xs font-bold text-espresso-900">{formatINR(r.weeklyRate)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-espresso-600">Monthly</div>
                        <div className="text-xs font-bold text-espresso-900">{formatINR(r.monthlyRate)}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-espresso-600">
                      <span>Security Deposit: <strong>{formatINR(r.securityDeposit)}</strong></span>
                      <Button size="sm" variant="gold" onClick={() => handleSelectMachine(r)}>
                        Select Machine
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Rental Request Form */}
      <section id="rental-request" className="bg-cream-200/70 py-14 border-t border-cream-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="coffee-card p-6 sm:p-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-espresso-900 text-gold-400 flex items-center justify-center">
                <CalendarClock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-espresso-900">
                  Request a Coffee Machine Rental
                </h2>
                <p className="text-xs text-espresso-600">
                  Submit your business details and installation location for a customized rental proposal.
                </p>
              </div>
            </div>

            {submittedRequest ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <h3 className="font-serif text-xl font-bold text-espresso-900">
                  Rental Request {submittedRequest.requestNumber} Submitted
                </h3>
                <p className="text-sm text-espresso-700">
                  Thank you, {submittedRequest.customerName}. Our commercial leasing desk will contact you
                  shortly regarding {submittedRequest.machineName || "your coffee machine rental"}.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <Button variant="outline" onClick={() => setSubmittedRequest(null)}>
                    Submit Another Request
                  </Button>
                  <a
                    href={buildWhatsAppLink(
                      settings.whatsAppNumber,
                      `Hello Samarth Enterprises, I submitted rental request ${submittedRequest.requestNumber} for ${submittedRequest.businessName}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                    </Button>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Selected Machine</label>
                  <select
                    {...register("rentalId")}
                    className="w-full h-10 rounded-xl border border-cream-400 bg-white px-3 text-sm"
                  >
                    <option value="">Recommend best machine for my volume</option>
                    {rentals.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.machineName} ({formatINR(r.monthlyRate)}/month)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Contact Person Name *</label>
                  <Input {...register("customerName")} />
                  {errors.customerName && <p className="text-xs text-red-600 mt-1">{errors.customerName.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Business / Company Name *</label>
                  <Input {...register("businessName")} />
                  {errors.businessName && <p className="text-xs text-red-600 mt-1">{errors.businessName.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Mobile Number *</label>
                  <Input {...register("mobileNumber")} />
                  {errors.mobileNumber && <p className="text-xs text-red-600 mt-1">{errors.mobileNumber.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Email Address *</label>
                  <Input type="email" {...register("email")} />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Rental Duration Plan *</label>
                  <select
                    {...register("rentalDurationType")}
                    className="w-full h-10 rounded-xl border border-cream-400 bg-white px-3 text-sm"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Custom">Custom Duration</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Duration Count (Days/Weeks/Months) *</label>
                  <Input type="number" min={1} {...register("durationCount")} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Preferred Start Date</label>
                  <Input type="date" {...register("startDate")} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">City *</label>
                  <Input {...register("city")} placeholder="Mumbai / Navi Mumbai / Thane" />
                  {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Installation Location / Address *</label>
                  <Input {...register("installationLocation")} placeholder="Office building, area, landmark" />
                  {errors.installationLocation && <p className="text-xs text-red-600 mt-1">{errors.installationLocation.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Additional Notes / Daily Cup Estimate</label>
                  <Textarea {...register("notes")} placeholder="Estimated daily cups, bean/premix preferences..." />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <Button type="submit" variant="gold" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit Rental Enquiry"}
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
