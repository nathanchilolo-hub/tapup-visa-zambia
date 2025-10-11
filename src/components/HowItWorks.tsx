import { Smartphone, CreditCard, ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/card";

const steps = [
  {
    icon: Smartphone,
    title: "Connect Mobile Money",
    description: "Link your MTN, Airtel, or Zamtel mobile money account securely to TapUp.",
    step: "01"
  },
  {
    icon: CreditCard,
    title: "Create Virtual Card",
    description: "Generate an instant virtual Visa card with funds from your mobile money balance.",
    step: "02"
  },
  {
    icon: ShoppingBag,
    title: "Shop Anywhere",
    description: "Use your virtual card for online payments worldwide - Spotify, Netflix, Amazon, and more.",
    step: "03"
  }
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Simple, Fast, and{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Seamless
            </span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Get your virtual Visa card in three easy steps
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {steps.map((step, index) => (
            <Card 
              key={index}
              className="relative p-8 hover:shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-2 bg-card"
            >
              {/* Step Number */}
              <div className="absolute top-6 right-6 text-6xl font-bold text-primary/10">
                {step.step}
              </div>

              {/* Icon */}
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-6 relative z-10">
                <step.icon className="w-7 h-7 text-primary-foreground" />
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold mb-3 relative z-10">{step.title}</h3>
              <p className="text-muted-foreground relative z-10">{step.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
