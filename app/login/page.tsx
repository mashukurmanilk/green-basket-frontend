import { Suspense } from "react";
import type { Metadata } from "next";
import AuthCard from "@/components/AuthCard";

export const metadata: Metadata = {
  title: "Log In – GreenBasket",
  description:
    "Log in to your GreenBasket account or register as a customer or store manager.",
};

function AuthFallback() {
  return <div className="min-h-screen bg-ink-950" />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthFallback />}>
      <AuthCard />
    </Suspense>
  );
}
