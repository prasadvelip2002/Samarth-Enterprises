"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coffee,
  Headphones,
  MessageCircle,
  Package,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
  CalendarClock,
} from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import {
  Banner,
  Brand,
  Category,
  PagedResult,
  ProductSummary,
  Testimonial,
  WebsiteContent,
} from "@/types/api";
import { buildWhatsAppLink, resolveImageUrl } from "@/lib/utils";
import { useApp } from "@/context/AppProviders";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge, Button, Skeleton } from "@/components/ui/primitives";

const MACHINE_SHOWCASE_TYPES = [
  {
    title: "Fully Automatic Coffee Machines",
    desc: "One-touch espresso, cappuccino, and latte preparation engineered for executive cabins and lounges.",
    href: "/coffee-machines",
  },
  {
    title: "Semi-Automatic Coffee Machines",
    desc: "Precision portafilter control for trained baristas crafting specialty espresso menus.",
    href: "/coffee-machines",
  },
  {
    title: "Bean-to-Cup Machines",
    desc: "Freshly ground whole-bean coffee dispensed in seconds for modern offices and hospitality.",
    href: "/coffee-machines",
  },
  {
    title: "Espresso Machines",
    desc: "High-thermal-stability single and multi-group espresso systems for cafés and restaurants.",
    href: "/coffee-machines",
  },
  {
    title: "Commercial Coffee Machines",
    desc: "High-throughput premix and bean-to-cup dispensers built for busy workplaces and institutions.",
    href: "/coffee-machines",
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: Coffee,
    title: "Quality Coffee Products",
    desc: "Carefully sourced Arabica beans, rich espresso blends, and consistent vending premixes.",
  },
  {
    icon: Award,
    title: "Trusted Coffee Equipment",
    desc: "Curated commercial and automatic coffee machines from respected industry brands.",
  },
  {
    icon: Wrench,
    title: "Professional Installation",
    desc: "End-to-end site setup, calibration, and operator training across Mumbai, Navi Mumbai & Thane.",
  },
  {
    icon: Headphones,
    title: "Technical Support",
    desc: "Responsive troubleshooting and timely technician visits to keep your coffee counter running.",
  },
  {
    icon: CalendarClock,
    title: "Flexible Rental Options",
    desc: "Daily, weekly, monthly, and tailored commercial rentals without heavy upfront capital.",
  },
  {
    icon: ShieldCheck,
    title: "Complete AMC Solutions",
    desc: "Scheduled preventive care and comprehensive Annual Maintenance Contracts.",
  },
];

export function HomeClient() {
  const { settings } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<ProductSummary[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [heroBanner, setHeroBanner] = useState<Banner | null>(null);
  const [heroContent, setHeroContent] = useState<WebsiteContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [cats, prods, brds, tests, banners, contents] = await Promise.all([
          apiRequest<Category[]>("/api/categories", { skipAuth: true }),
          apiRequest<PagedResult<ProductSummary>>("/api/products?featured=true&pageSize=8", { skipAuth: true }),
          apiRequest<Brand[]>("/api/brands", { skipAuth: true }),
          apiRequest<Testimonial[]>("/api/testimonials", { skipAuth: true }),
          apiRequest<Banner[]>("/api/banners?placement=Hero", { skipAuth: true }),
          apiRequest<WebsiteContent[]>("/api/content", { skipAuth: true }),
        ]);
        if (!mounted) return;
        setCategories(cats.filter((c) => c.showOnHomepage).slice(0, 6));
        setFeaturedProducts(prods.items);
        setBrands(brds);
        setTestimonials(tests);
        setHeroBanner(banners[0] ?? null);
        setHeroContent(contents.find((c) => c.sectionKey === "hero") ?? null);
      } catch {
        // Keep clean graceful empty/fallback state when API is offline
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const heroTitle =
    heroBanner?.title || heroContent?.title || "Your Perfect Coffee Experience Starts Here";
  const heroSubtitle =
    heroBanner?.subtitle ||
    heroContent?.subtitle ||
    "Premium Coffee Machines, Quality Coffee Beans and Complete Café Solutions for Homes, Offices and Businesses.";
  const heroImage = resolveImageUrl(heroBanner?.imageUrl || "/images/hero-coffee.jpg");

  const waGeneral = buildWhatsAppLink(
    settings.whatsAppNumber,
    "Hello Samarth Enterprises, I would like to discuss setting up coffee machines and coffee solutions."
  );

  return (
    <PublicShell>
      {/* B. Hero Section */}
      <section className="relative overflow-hidden bg-espresso-950 text-cream-50">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Commercial espresso machine preparing fresh crema coffee"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-espresso-950 via-espresso-950/85 to-espresso-950/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-400 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              {settings.businessName} • {settings.tagline}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12]">
              {heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-cream-200/90 leading-relaxed">
              {heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href={heroBanner?.ctaLink || "/products"}>
                <Button variant="gold" size="lg">
                  {heroBanner?.ctaText || "Explore Products"} <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href={heroBanner?.secondaryCtaLink || "/contact"}>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-white/10 border-white/25 text-white hover:bg-white/20"
                >
                  {heroBanner?.secondaryCtaText || "Enquire Now"}
                </Button>
              </Link>
            </div>
            <div className="pt-4 flex flex-wrap gap-6 text-xs text-cream-300/80 border-t border-white/10">
              <span>Serving {settings.serviceLocations}</span>
              <span>•</span>
              <span>Sales, Rentals, Installation & AMC</span>
            </div>
          </div>
        </div>
      </section>

      {/* C. Business Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Explore Solutions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
              Business & Home Coffee Categories
            </h2>
          </div>
          <Link href="/products" className="text-sm font-semibold text-gold-600 hover:underline inline-flex items-center gap-1">
            Browse Complete Catalogue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-72 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const targetHref =
                cat.slug === "coffee-machines"
                  ? "/coffee-machines"
                  : cat.slug === "coffee-beans"
                  ? "/coffee-beans"
                  : cat.slug === "coffee-premixes"
                  ? "/premixes"
                  : cat.slug === "white-label-coffee"
                  ? "/white-label"
                  : `/products?category=${cat.slug}`;

              return (
                <Link
                  key={cat.id}
                  href={targetHref}
                  className="coffee-card overflow-hidden group flex flex-col"
                >
                  <div className="aspect-[16/10] bg-cream-200 overflow-hidden relative">
                    <img
                      src={resolveImageUrl(cat.imageUrl)}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="font-serif text-xl font-bold text-espresso-900 group-hover:text-gold-600 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-espresso-600 mt-2 mb-5 flex-1">
                      {cat.description}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-espresso-900 group-hover:text-gold-600">
                      Explore <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* D. Featured Products */}
      <section className="bg-cream-200/60 py-16 sm:py-20 border-y border-cream-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                Sample Catalogue (Demo Pricing)
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
                Featured Equipment & Blends
              </h2>
            </div>
            <Link href="/products">
              <Button variant="outline">
                View All Products <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-96 w-full" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="coffee-card p-10 text-center">
              <p className="text-espresso-700">
                Connect the ASP.NET Core backend API to load dynamic featured products from PostgreSQL.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* E. Coffee Machine Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Commercial & Automatic Systems
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 leading-tight">
              Coffee Machine Showcase
            </h2>
            <p className="text-espresso-600 leading-relaxed">
              Whether you operate a high-volume specialty café, a corporate workspace, or an executive studio,
              we supply and service equipment calibrated for consistent beverage quality.
            </p>
            <div className="rounded-2xl overflow-hidden border border-cream-300 bg-white shadow-sm">
              <img
                src="/images/machine-casadio-espresso.jpg"
                alt="Commercial espresso machine showcase"
                className="w-full h-64 object-cover"
              />
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/coffee-machines">
                <Button variant="default">Explore All Machines</Button>
              </Link>
              <Link href="/contact?subject=Coffee+Machine+Enquiry">
                <Button variant="gold">Enquire Now</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MACHINE_SHOWCASE_TYPES.map((item, idx) => (
              <Link
                key={item.title}
                href={item.href}
                className={`coffee-card p-6 flex flex-col justify-between ${
                  idx === 4 ? "sm:col-span-2" : ""
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-gold-600 mb-2">0{idx + 1}</div>
                  <h3 className="font-serif text-lg font-bold text-espresso-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-espresso-600">{item.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-900">
                  View Category <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* F. Coffee Beans, Premixes & White Label Highlight */}
      <section className="bg-espresso-900 text-cream-100 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="gold">Beans, Premixes & Private Label</Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              Coffee Beans, Vending Premixes & White Label Solutions
            </h2>
            <p className="text-cream-300 leading-relaxed">
              Supply your café, office pantry, or retail shelf with consistent, fresh-tasting coffee consumables:
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                "Coffee Beans",
                "Espresso Blends",
                "Instant Coffee",
                "Coffee Premixes",
                "Vending Coffee Products",
                "White Label Coffee",
              ].map((label) => (
                <div key={label} className="flex items-center gap-2 text-cream-100">
                  <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-2xl bg-espresso-800/90 border border-gold-500/30 space-y-3">
              <div className="flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-wider">
                <Package className="w-4 h-4" /> White Label Program
              </div>
              <h3 className="font-serif text-2xl font-bold text-white">
                Create Your Own Coffee Brand
              </h3>
              <p className="text-sm text-cream-300">
                Explore customized coffee branding, bespoke roast blends, and private-label packaging tailored for
                cafés, hospitality groups, and emerging coffee brands.
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <Link href="/white-label">
                  <Button variant="gold">Request a Quote <ArrowRight className="w-4 h-4" /></Button>
                </Link>
                <Link href="/coffee-beans">
                  <Button variant="outline" className="bg-transparent border-cream-400/30 text-white hover:bg-white/10">
                    Shop Beans & Premixes
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src="/images/product-arabica-beans.jpg"
              alt="Roasted Arabica coffee beans packaging"
              className="rounded-2xl object-cover h-64 w-full border border-white/10"
            />
            <img
              src="/images/product-espresso-blend.jpg"
              alt="Espresso coffee blend"
              className="rounded-2xl object-cover h-64 w-full border border-white/10 mt-6"
            />
          </div>
        </div>
      </section>

      {/* G. Rental Solutions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="coffee-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Commercial Equipment Leasing
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 leading-tight">
              Premium Coffee Machines. Flexible Rental Solutions.
            </h2>
            <p className="text-espresso-600 leading-relaxed">
              Equip your workplace or hospitality venue with zero heavy upfront capital. Our rental plans include
              installation, calibration, and preventive service support for:
            </p>
            <div className="flex flex-wrap gap-2">
              {["Offices", "Cafés", "Hotels", "Restaurants", "Commercial Spaces"].map((sector) => (
                <Badge key={sector} variant="muted" className="px-3 py-1 text-xs">
                  {sector}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/rentals">
                <Button variant="default">Explore Rental Options</Button>
              </Link>
              <Link href="/rentals#rental-request">
                <Button variant="gold">Request Rental Enquiry</Button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 bg-cream-200 min-h-[300px]">
            <img
              src="/images/cat-cafe.jpg"
              alt="Commercial café coffee machine setup"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* H. Why Choose Samarth Enterprises? */}
      <section className="bg-cream-200/70 py-16 sm:py-20 border-y border-cream-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Our Commitment
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-1">
              Why Choose Samarth Enterprises?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="coffee-card p-6 space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-espresso-900 text-gold-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-espresso-900">{item.title}</h3>
                  <p className="text-sm text-espresso-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* I. Our Brands */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
            Equipment & Product Partners
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso-900 mt-1">
            Our Brands
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {(brands.length > 0
            ? brands
            : [
                { id: "1", name: "Bosch", slug: "bosch" },
                { id: "2", name: "Vero", slug: "vero" },
                { id: "3", name: "Casadio", slug: "casadio" },
                { id: "4", name: "Godrej Ecostar", slug: "godrej-ecostar" },
                { id: "5", name: "Samarth Signature", slug: "samarth-signature" },
              ]
          ).map((brand) => (
            <Link
              key={brand.id}
              href={`/products?brand=${brand.slug}`}
              className="coffee-card p-6 flex items-center justify-center text-center hover:bg-cream-50"
            >
              <span className="font-serif text-lg font-bold tracking-wide text-espresso-800">
                {brand.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* J. Demo Customer Testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-white py-16 sm:py-20 border-t border-cream-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <Badge variant="gold">Demo Testimonials (Editable in Admin)</Badge>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mt-2">
                  Client Experience Showcase
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div key={t.id} className="coffee-card p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {[...Array(t.rating)].map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-gold-500 text-gold-500" />
                        ))}
                      </div>
                      {t.isDemo && (
                        <span className="text-[10px] uppercase tracking-wider bg-cream-200 text-espresso-700 px-2 py-0.5 rounded-full font-semibold">
                          Sample Demo
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-espresso-700 leading-relaxed italic">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-cream-200">
                    <div className="font-semibold text-sm text-espresso-900">{t.authorName}</div>
                    <div className="text-xs text-espresso-600">
                      {t.roleOrBusiness} • {t.city}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* K. Call To Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-3xl bg-gradient-to-br from-espresso-900 to-espresso-800 text-white p-8 sm:p-14 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="max-w-xl space-y-3 text-center lg:text-left">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Let&apos;s Build Your Perfect Coffee Setup
            </h2>
            <p className="text-cream-300 text-sm sm:text-base">
              Speak with our team in Mumbai, Navi Mumbai & Thane for machine recommendations, tastings,
              rental quotes, or AMC coverage.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3.5 shrink-0">
            <Link href="/contact">
              <Button variant="gold" size="lg">
                Contact Us <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <a href={waGeneral} target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Enquiry
              </Button>
            </a>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
