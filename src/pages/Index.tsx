import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import FeaturesSection from "@/components/FeaturesSection";
import VirtualCardShowcase from "@/components/VirtualCardShowcase";
import ProvidersSection from "@/components/ProvidersSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorks />
        <VirtualCardShowcase />
        <ProvidersSection />
        <FAQSection />
        <CTASection />
      </main>
      <footer className="border-t border-border py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto text-center space-y-4">
            <p className="text-muted-foreground">
              &copy; 2025 TapUp. Bridging mobile money and global commerce.
            </p>
            <p className="text-sm text-muted-foreground">
              Powered by MTN, Airtel, and Zamtel Mobile Money
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
