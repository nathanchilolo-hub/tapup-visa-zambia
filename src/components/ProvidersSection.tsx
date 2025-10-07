import { Card } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

const providers = [
  {
    name: "MTN",
    color: "from-yellow-400 to-yellow-600",
    features: ["Instant transfers", "24/7 availability", "No hidden fees"]
  },
  {
    name: "Airtel",
    color: "from-red-500 to-red-700",
    features: ["Quick setup", "Secure connection", "Real-time sync"]
  },
  {
    name: "Zamtel",
    color: "from-green-500 to-green-700",
    features: ["Easy integration", "Low charges", "Fast processing"]
  }
];

const ProvidersSection = () => {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Supported{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Mobile Money
            </span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Connect your preferred mobile money provider seamlessly
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {providers.map((provider, index) => (
            <Card 
              key={index}
              className="p-8 hover:shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-2"
            >
              {/* Provider Logo/Name */}
              <div className={`w-full h-32 rounded-lg bg-gradient-to-br ${provider.color} flex items-center justify-center mb-6`}>
                <span className="text-4xl font-bold text-white">{provider.name}</span>
              </div>

              {/* Features */}
              <div className="space-y-3">
                {provider.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProvidersSection;
