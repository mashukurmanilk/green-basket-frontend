import type { Metadata } from "next";
import CheckoutView from "@/components/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout – GreenBasket",
  description:
    "Enter your delivery address and place your GreenBasket grocery order.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
