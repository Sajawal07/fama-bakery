import { MotionConfig } from "motion/react";
import { Hero } from "@/components/hero/Hero";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { OrderBar } from "@/components/layout/OrderBar";
import { MenuSection } from "@/components/menu/MenuSection";
import { BestSellers } from "@/components/sections/BestSellers";
import { Gallery } from "@/components/sections/Gallery";
import { OrderSection } from "@/components/sections/OrderSection";
import { Story } from "@/components/sections/Story";
import { Testimonials } from "@/components/sections/Testimonials";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { Seo } from "@/components/Seo";
import { OrderProvider } from "@/order/OrderContext";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <OrderProvider>
        <Seo />
        <Header />
        <main>
          <Hero />
          <MenuSection />
          <BestSellers />
          <WhyChoose />
          <Story />
          <Testimonials />
          <Gallery />
          <OrderSection />
        </main>
        <Footer />
        <OrderBar />
      </OrderProvider>
    </MotionConfig>
  );
}
