"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Layers, Package, Sparkles, Tag } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { WhiteLabelRequest } from "@/types/api";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Input, Textarea } from "@/components/ui/primitives";

const whiteLabelSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  contactPerson: z.string().min(2, "Contact person is required"),
  mobileNumber: z.string().min(8, "Mobile number is required"),
  email: z.string().email("Valid email is required"),
  productType: z.string().min(2, "Product type is required"),
  expectedQuantity: z.string().min(1, "Expected quantity is required"),
  packagingRequirements: z.string().min(3, "Packaging details are required"),
  additionalInformation: z.string().optional(),
});

type WhiteLabelFormValues = z.infer<typeof whiteLabelSchema>;

export default function WhiteLabelPage() {
  const [submitted, setSubmitted] = useState<WhiteLabelRequest | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WhiteLabelFormValues>({
    resolver: zodResolver(whiteLabelSchema),
    defaultValues: {
      productType: "Roasted Coffee Beans",
    },
  });

  const onSubmit = async (values: WhiteLabelFormValues) => {
    try {
      const res = await apiRequest<WhiteLabelRequest>("/api/white-label", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSubmitted(res);
      toast.success(`Quote request ${res.requestNumber} received!`);
      reset();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit request");
    }
  };

  return (
    <PublicShell>
      {/* Hero */}
      <section className="bg-espresso-950 text-cream-50 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Badge variant="gold">Private Label & B2B Coffee Manufacturing</Badge>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
              Launch Your Own Coffee Brand with Samarth Enterprises
            </h1>
            <p className="text-cream-300 text-base leading-relaxed">
              Create your own coffee brand with customized roast profiles, private label packaging,
              flexible bulk orders, and dedicated hospitality or retail supply.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a href="#quote-form">
                <Button variant="gold" size="lg">Request a Quote</Button>
              </a>
              <Link href="/white-label-products">
                <Button variant="outline" size="lg" className="bg-white/10 border-white/25 text-white hover:bg-white/20">
                  View Sample Packs
                </Button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/product-arabica-beans.jpg"
              alt="Custom private label coffee packaging"
              className="rounded-3xl border border-white/10 shadow-2xl w-full h-80 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: Sparkles, title: "Customized Coffee Beans", desc: "Arabica, Robusta, and signature espresso blends roasted to your flavor profile." },
            { icon: Package, title: "Private Label Packaging", desc: "Valve pouches, kraft bags, and premix sachets carrying your brand identity." },
            { icon: Tag, title: "Custom Branding", desc: "Tailored label sizing and shelf-ready finishing for cafés, hotels, and D2C brands." },
            { icon: Layers, title: "Packaging Solutions", desc: "250g retail packs, 1kg café packs, and bulk commercial foodservice sacks." },
            { icon: Package, title: "Bulk Orders", desc: "Scalable wholesale supply schedules aligned with your inventory turnover." },
            { icon: Sparkles, title: "Business Enquiries", desc: "Direct consultation for corporate gifting, gyms, hospitality groups, and startups." },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="coffee-card p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-espresso-900 text-gold-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-bold text-espresso-900">{f.title}</h3>
                <p className="text-sm text-espresso-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quote Form */}
      <section id="quote-form" className="bg-cream-200/70 py-14 border-t border-cream-300">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="coffee-card p-6 sm:p-10 space-y-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900">
                Request a White Label Quote
              </h2>
              <p className="text-sm text-espresso-600 mt-1">
                All enquiries are stored in our database and reviewed by our B2B team.
              </p>
            </div>

            {submitted ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <h3 className="font-serif text-xl font-bold text-espresso-900">
                  White Label Request {submitted.requestNumber} Received
                </h3>
                <p className="text-sm text-espresso-700">
                  Thank you, {submitted.contactPerson} ({submitted.companyName}). Our private label specialist
                  will get in touch shortly.
                </p>
                <Button variant="outline" onClick={() => setSubmitted(null)}>
                  Submit Another Enquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Company Name *</label>
                  <Input {...register("companyName")} />
                  {errors.companyName && <p className="text-xs text-red-600 mt-1">{errors.companyName.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Contact Person *</label>
                  <Input {...register("contactPerson")} />
                  {errors.contactPerson && <p className="text-xs text-red-600 mt-1">{errors.contactPerson.message}</p>}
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
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Product Type *</label>
                  <select
                    {...register("productType")}
                    className="w-full h-10 rounded-xl border border-cream-400 bg-white px-3 text-sm"
                  >
                    <option value="Roasted Coffee Beans">Roasted Coffee Beans</option>
                    <option value="Espresso Blend">Custom Espresso Blend</option>
                    <option value="Instant Coffee">Instant Coffee</option>
                    <option value="Coffee Premixes">Coffee / Cappuccino Premixes</option>
                    <option value="Multiple Products">Multiple Coffee Products</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Expected Quantity *</label>
                  <Input {...register("expectedQuantity")} placeholder="e.g. 50 kg / month" />
                  {errors.expectedQuantity && <p className="text-xs text-red-600 mt-1">{errors.expectedQuantity.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Packaging Requirements *</label>
                  <Input {...register("packagingRequirements")} placeholder="e.g. 250g & 1kg matte stand-up valve pouches" />
                  {errors.packagingRequirements && <p className="text-xs text-red-600 mt-1">{errors.packagingRequirements.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Additional Information</label>
                  <Textarea {...register("additionalInformation")} placeholder="Target launch timeline, roast preferences, or branding notes..." />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <Button type="submit" variant="gold" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Request a Quote"}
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
