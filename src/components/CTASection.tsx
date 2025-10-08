import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const CTASection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGetStarted = () => {
    if (user) {
      navigate('/create-card');
    } else {
      navigate('/auth');
    }
  };

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-secondary to-primary p-12 md:p-16 text-center">
            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-foreground/10 rounded-full blur-3xl" />
            
            {/* Content */}
            <div className="relative z-10 space-y-6">
              <h2 className="text-4xl md:text-5xl font-bold text-primary-foreground">
                Ready to Start Shopping Online?
              </h2>
              <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto">
                Join thousands of Zambians already using TapUp to access global online services
              </p>
              <div className="pt-4">
                <Button 
                  size="lg" 
                  className="bg-background text-foreground hover:bg-background/90 text-lg"
                  onClick={handleGetStarted}
                >
                  Get Your Virtual Card Now
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
