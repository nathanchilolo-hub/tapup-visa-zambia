import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import ProvidersSection from "@/components/ProvidersSection";
import VirtualCardShowcase from "@/components/VirtualCardShowcase";
import CTASection from "@/components/CTASection";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <HowItWorks />
        <VirtualCardShowcase />
        <ProvidersSection />
        <CTASection />
      </main>
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 TapUp. Bridging mobile money and global commerce.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
