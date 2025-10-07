import { Card } from "@/components/ui/card";
import { Shield, Zap, Globe } from "lucide-react";
import virtualCard from "@/assets/virtual-card.png";

const features = [
  {
    icon: Shield,
    title: "Secure & Safe",
    description: "Bank-level encryption protects your transactions"
  },
  {
    icon: Zap,
    title: "Instant Creation",
    description: "Get your card in seconds, not days"
  },
  {
    icon: Globe,
    title: "Global Acceptance",
    description: "Use anywhere Visa is accepted online"
  }
];

const VirtualCardShowcase = () => {
  return (
    <section className="py-24 bg-gradient-to-br from-muted/50 to-background">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Card Visual */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary rounded-3xl blur-3xl opacity-20" />
            <Card className="relative p-8 bg-card/80 backdrop-blur-sm">
              <img 
                src={virtualCard} 
                alt="TapUp Virtual Visa Card" 
                className="w-full h-auto transform hover:scale-105 transition-transform duration-300"
              />
            </Card>
          </div>

          {/* Features */}
          <div className="space-y-8">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Your Virtual{" "}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Visa Card
                </span>
              </h2>
              <p className="text-xl text-muted-foreground">
                A powerful digital card that works just like a physical card, but better
              </p>
            </div>

            <div className="space-y-6">
              {features.map((feature, index) => (
                <div key={index} className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VirtualCardShowcase;
