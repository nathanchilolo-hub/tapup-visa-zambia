import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CreditCard, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import { z } from 'zod';

const cardSchema = z.object({
  phoneNumber: z.string().min(10, { message: "Phone number must be at least 10 digits" }),
  provider: z.enum(['MTN', 'Airtel', 'Zamtel'], { message: "Please select a provider" }),
  initialBalance: z.number().min(0, { message: "Balance must be positive" }),
});

const CreateVirtualCard = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [provider, setProvider] = useState<string>('');
  const [initialBalance, setInitialBalance] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  useEffect(() => {
    // Load user profile data
    const loadProfile = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('phone_number, preferred_provider')
        .eq('id', user.id)
        .single();

      if (data) {
        if (data.phone_number) setPhoneNumber(data.phone_number);
        if (data.preferred_provider) setProvider(data.preferred_provider);
      }
    };

    loadProfile();
  }, [user]);

  const generateCardDetails = () => {
    const cardNumber = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('');
    const cvv = Array.from({ length: 3 }, () => Math.floor(Math.random() * 10)).join('');
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 3);
    
    return {
      cardNumber: cardNumber.match(/.{1,4}/g)?.join(' ') || cardNumber,
      cvv,
      expiryDate: expiryDate.toISOString().split('T')[0],
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      cardSchema.parse({
        phoneNumber,
        provider,
        initialBalance: parseFloat(initialBalance) || 0,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
        return;
      }
    }

    setLoading(true);

    try {
      // Update profile with phone and provider
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          phone_number: phoneNumber,
          preferred_provider: provider as 'MTN' | 'Airtel' | 'Zamtel',
        })
        .eq('id', user?.id);

      if (profileError) throw profileError;

      // Generate card details
      const cardDetails = generateCardDetails();

      // Create virtual card
      const { error: cardError } = await supabase
        .from('virtual_cards')
        .insert({
          user_id: user?.id,
          card_number: cardDetails.cardNumber.replace(/\s/g, ''),
          cvv: cardDetails.cvv,
          expiry_date: cardDetails.expiryDate,
          balance: parseFloat(initialBalance) || 0,
          status: 'active',
        });

      if (cardError) throw cardError;

      toast({
        title: "Success!",
        description: "Your virtual card has been created successfully.",
      });

      navigate('/dashboard');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create virtual card",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <CreditCard className="w-8 h-8 text-primary-foreground" />
                </div>
              </div>
              <div className="text-center">
                <CardTitle className="text-3xl">Create Virtual Card</CardTitle>
                <CardDescription className="text-lg mt-2">
                  Link your mobile money account to create your virtual card
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Mobile Money Number</Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    placeholder="Enter your mobile money number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="provider">Mobile Money Provider</Label>
                  <Select value={provider} onValueChange={setProvider} disabled={loading}>
                    <SelectTrigger id="provider">
                      <SelectValue placeholder="Select your provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MTN">MTN</SelectItem>
                      <SelectItem value="Airtel">Airtel</SelectItem>
                      <SelectItem value="Zamtel">Zamtel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="initialBalance">Initial Balance (Optional)</Label>
                  <Input
                    id="initialBalance"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={initialBalance}
                    onChange={(e) => setInitialBalance(e.target.value)}
                    disabled={loading}
                  />
                  <p className="text-sm text-muted-foreground">
                    You can top up your card later from your mobile money account
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  variant="hero"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Card...
                    </>
                  ) : (
                    'Create Virtual Card'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default CreateVirtualCard;
