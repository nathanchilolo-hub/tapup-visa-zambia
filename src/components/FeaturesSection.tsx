import { Card } from "@/components/ui/card";
import { Wallet, Lock, Clock, Users } from "lucide-react";

const stats = [
  {
    icon: Wallet,
    value: "K10",
    label: "Service Charge",
    description: "One-time fee to create your card"
  },
  {
    icon: Clock,
    value: "< 30s",
    label: "Card Creation",
    description: "Get your virtual card in seconds"
  },
  {
    icon: Lock,
    value: "100%",
    label: "Secure",
    description: "Bank-level encryption protection"
  },
  {
    icon: Users,
    value: "1000+",
    label: "Active Users",
    description: "Zambians shopping online daily"
  }
];

const FeaturesSection = () => {
  return (
    <section className="py-24 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Why Choose{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              TapUp?
            </span>
          </h2>
          <p className="text-xl text-muted-foreground">
            The most convenient way to access global online services from Zambia
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {stats.map((stat, index) => (
            <Card 
              key={index}
              className="p-6 text-center hover:shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="relative z-10 space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                
                <div className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {stat.value}
                </div>
                
                <div className="font-semibold text-foreground">
                  {stat.label}
                </div>
                
                <p className="text-sm text-muted-foreground">
                  {stat.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
