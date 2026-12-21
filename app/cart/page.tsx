import type { Metadata } from "next";
import CartView from "@/components/CartView";

export const metadata: Metadata = {
  title: "My Cart – GreenBasket",
  description:
    "Review the grocery items in your GreenBasket cart, adjust quantities and proceed to checkout.",
};

export default function CartPage() {
  return <CartView />;
}
