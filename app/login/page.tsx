import type { Metadata } from "next";
import AuthCard from "@/components/AuthCard";

export const metadata: Metadata = {
  title: "Log In – GreenBasket",
  description:
    "Log in to your GreenBasket account or register as a customer or store manager.",
};

export default function LoginPage() {
  return <AuthCard />;
}
