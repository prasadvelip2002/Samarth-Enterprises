"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { Enquiry, EnquiryType } from "@/types/api";
import { buildWhatsAppLink } from "@/lib/utils";
import { useApp } from "@/context/AppProviders";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Input, Textarea } from "@/components/ui/primitives";

const enquirySchema = z.object({
  enquiryType: z.enum(["General", "Product", "Rental", "Quote", "Contact"]),
  name: z.string().min(2, "Name is required"),
  companyName: z.string().optional(),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(8, "Valid phone number is required"),
  city: z.string().optional(),
  subject: z.string().min(3, "Subject is required"),
  message: z.string().min(5, "Message is required"),
});

type EnquiryFormValues = z.infer<typeof enquirySchema>;

export default function ContactPage() {
  const { settings } = useApp();
  const [submitted, setSubmitted] = useState<Enquiry | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      enquiryType: "Contact",
      city: "Mumbai",
    },
  });

  const onSubmit = async (values: EnquiryFormValues) => {
    try {
      const res = await apiRequest<Enquiry>("/api/enquiries", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          enquiryType: values.enquiryType as EnquiryType,
        }),
      });
      setSubmitted(res);
      toast.success(`Enquiry ${res.enquiryNumber} submitted!`);
      reset();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit enquiry");
    }
  };

  return (
    <PublicShell>
      <section className="bg-espresso-950 text-cream-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <Badge variant="gold">Get in Touch</Badge>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
            Contact {settings.businessName}
          </h1>
          <p className="text-cream-300 max-w-2xl">
            Reach our team for coffee machine purchases, rentals, beans, premixes, white-label coffee, or AMC enquiries.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="coffee-card p-6 space-y-5">
            <h2 className="font-serif text-2xl font-bold text-espresso-900">Direct Contact Channels</h2>
            <p className="text-xs text-espresso-600">
              All contact details are configurable via the Admin Dashboard.
            </p>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase text-espresso-600 font-semibold">Primary Contact Number</div>
                  <a href={`tel:${settings.primaryPhone.replace(/\s+/g, "")}`} className="font-bold text-espresso-900 hover:text-gold-600">
                    {settings.primaryPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase text-espresso-600 font-semibold">Sales / Promotional Enquiry Line</div>
                  <a href={`tel:${settings.secondaryPhone.replace(/\s+/g, "")}`} className="font-bold text-espresso-900 hover:text-gold-600">
                    {settings.secondaryPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase text-espresso-600 font-semibold">Email</div>
                  <a href={`mailto:${settings.email}`} className="font-medium text-espresso-900 hover:text-gold-600">
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase text-espresso-600 font-semibold">Service Locations</div>
                  <div className="font-medium text-espresso-900">{settings.serviceLocations}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Instagram className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase text-espresso-600 font-semibold">Instagram</div>
                  <div className="font-medium text-espresso-900">{settings.instagramHandle}</div>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppLink(
                settings.whatsAppNumber,
                "Hello Samarth Enterprises, I would like to connect regarding your coffee solutions."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Start WhatsApp Enquiry
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="coffee-card p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-bold text-espresso-900">Send Us an Enquiry</h2>
            {submitted ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <h3 className="font-serif text-xl font-bold">Enquiry {submitted.enquiryNumber} Received</h3>
                <p className="text-sm text-espresso-700">
                  Thank you, {submitted.name}. Our team will follow up promptly.
                </p>
                <Button variant="outline" onClick={() => setSubmitted(null)}>Send Another Message</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Enquiry Type</label>
                  <select
                    {...register("enquiryType")}
                    className="w-full h-10 rounded-xl border border-cream-400 bg-white px-3 text-sm"
                  >
                    <option value="Contact">General Contact</option>
                    <option value="Product">Coffee Machine / Product</option>
                    <option value="Rental">Machine Rental</option>
                    <option value="Quote">Bulk / B2B Quote</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Your Name *</label>
                  <Input {...register("name")} />
                  {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Company / Café Name</label>
                  <Input {...register("companyName")} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Mobile Number *</label>
                  <Input {...register("phone")} />
                  {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Email Address *</label>
                  <Input type="email" {...register("email")} />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">City</label>
                  <Input {...register("city")} />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Subject *</label>
                  <Input {...register("subject")} placeholder="How can we help?" />
                  {errors.subject && <p className="text-xs text-red-600 mt-1">{errors.subject.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-espresso-800 block mb-1.5">Message *</label>
                  <Textarea {...register("message")} placeholder="Share your setup requirements, daily cup count, or product questions..." />
                  {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message.message}</p>}
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <Button type="submit" variant="gold" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? "Sending..." : "Submit Enquiry"}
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
