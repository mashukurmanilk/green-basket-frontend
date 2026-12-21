"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { restoreSession } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";

/**
 * Switches between the public storefront chrome (Navbar, Footer, BackToTop)
 * and the dedicated Dashboard layout chrome (SRS §3.3).
 */
export default function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard") ?? false;

  useEffect(() => {
    void restoreSession();
  }, []);

  if (isDashboard) {
    return <main className="min-h-screen flex-1">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <BackToTop />
    </>
  );
}
