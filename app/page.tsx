import About from "@/components/About";
import Categories from "@/components/Categories";
import Faq from "@/components/Faq";
import FeaturedProducts from "@/components/FeaturedProducts";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import Newsletter from "@/components/Newsletter";
import QuickFeatures from "@/components/QuickFeatures";
import SpecialOffers from "@/components/SpecialOffers";
import Testimonials from "@/components/Testimonials";
import WhyChoose from "@/components/WhyChoose";

export default function Home() {
  return (
    <>
      <Hero />
      <QuickFeatures />
      <About />
      <HowItWorks />
      <FeaturedProducts />
      <SpecialOffers />
      <Categories />
      <WhyChoose />
      <Testimonials />
      <Faq />
      <Newsletter />
    </>
  );
}
