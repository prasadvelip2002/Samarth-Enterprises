import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/context/AppProviders";

export const metadata: Metadata = {
  title: {
    default: "Samarth Enterprises | Your Coffee Partner — Coffee Machines, Beans & Café Solutions",
    template: "%s | Samarth Enterprises",
  },
  description:
    "Premium coffee machines, quality coffee beans, vending premixes, flexible rentals, white-label coffee, installation, servicing & AMC across Mumbai, Navi Mumbai, and Thane.",
  openGraph: {
    title: "Samarth Enterprises — Your Coffee Partner",
    description:
      "Commercial & automatic coffee machines, roasted coffee beans, premixes, rentals, and AMC services in Mumbai, Navi Mumbai & Thane.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
