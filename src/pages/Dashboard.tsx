import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CreditCard, Plus, Wallet, Calendar, Lock, Send, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import SendMoneyDialog from '@/components/SendMoneyDialog';

interface VirtualCard {
  id: string;
  card_number: string;
  cvv: string;
  id_number: string;
  expiry_date: string;
  balance: number;
  status: string;
  created_at: string;
}

const Dashboard = () => {
  const [cards, setCards] = useState<VirtualCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<VirtualCard | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    fetchCards();
  }, [user, navigate]);

  const fetchCards = async () => {
    try {
      const { data, error } = await supabase
        .from('virtual_cards')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setCards(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch cards",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (cardNumber: string) => {
    return cardNumber.match(/.{1,4}/g)?.join(' ') || cardNumber;
  };

  const formatExpiryDate = (date: string) => {
    const d = new Date(date);
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear()).slice(-2)}`;
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="flex justify-between items-center mb-12">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                My Virtual Card
              </h1>
              <p className="text-muted-foreground">
                Manage your virtual card and balance
              </p>
            </div>
            {cards.length === 0 && !loading && (
              <Button 
                size="lg"
                variant="hero"
                onClick={() => navigate('/create-card')}
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Card
              </Button>
            )}
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="flex justify-center items-center min-h-[400px]">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : cards.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
                  <CreditCard className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No cards yet</h3>
                <p className="text-muted-foreground mb-6 text-center max-w-md">
                  Create your first virtual card to start shopping online with your mobile money
                </p>
                <Button onClick={() => navigate('/create-card')} variant="hero">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Card
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-2">
              {cards.map((card) => (
                <div key={card.id} className="group">
                  {/* Virtual Card Design */}
                  <div className="relative rounded-2xl p-8 bg-gradient-to-br from-primary via-secondary to-primary overflow-hidden shadow-[var(--shadow-primary)] transition-all duration-300 hover:scale-105 hover:shadow-[var(--shadow-primary)] mb-4">
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-primary-foreground/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-primary-foreground/10 rounded-full blur-3xl" />
                    
                    {/* Card Content */}
                    <div className="relative z-10 space-y-8">
                      {/* Card Header */}
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <div className="w-12 h-12 rounded-lg bg-primary-foreground/20 backdrop-blur-sm flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-primary-foreground" />
                          </div>
                          <div>
                            <p className="text-primary-foreground/80 text-sm font-medium">TapUp</p>
                            <p className="text-primary-foreground/60 text-xs">Virtual Card</p>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          card.status === 'active' 
                            ? 'bg-accent/20 text-accent-foreground' 
                            : 'bg-destructive/20 text-destructive-foreground'
                        }`}>
                          {card.status.toUpperCase()}
                        </div>
                      </div>

                      {/* Card Number */}
                      <div>
                        <p className="text-primary-foreground text-2xl font-mono tracking-wider">
                          {formatCardNumber(card.card_number)}
                        </p>
                      </div>

                      {/* Card Footer */}
                      <div className="flex justify-between items-end">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-primary-foreground/60 text-xs">
                            <Calendar className="w-3 h-3" />
                            <span>VALID THRU</span>
                          </div>
                          <p className="text-primary-foreground text-lg font-mono">
                            {formatExpiryDate(card.expiry_date)}
                          </p>
                        </div>
                        <div className="space-y-1 text-right">
                          <div className="flex items-center gap-2 text-primary-foreground/60 text-xs justify-end">
                            <Lock className="w-3 h-3" />
                            <span>CVV</span>
                          </div>
                          <p className="text-primary-foreground text-lg font-mono">
                            {card.cvv}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Info */}
                  <Card>
                    <CardContent className="p-6 space-y-4">
                      {/* Card ID */}
                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <Hash className="w-5 h-5 text-primary" />
                        <div className="flex-1">
                          <p className="text-xs text-muted-foreground">Your Card ID</p>
                          <p className="text-lg font-mono font-bold">{card.id_number}</p>
                        </div>
                      </div>
                      
                      {/* Balance and Actions */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Wallet className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Available Balance</p>
                            <p className="text-2xl font-bold">K{card.balance.toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setSelectedCard(card);
                              setSendDialogOpen(true);
                            }}
                          >
                            <Send className="w-4 h-4 mr-2" />
                            Send
                          </Button>
                          <Button variant="outline">
                            Top Up
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      {/* Send Money Dialog */}
      {selectedCard && (
        <SendMoneyDialog
          open={sendDialogOpen}
          onOpenChange={setSendDialogOpen}
          fromCardId={selectedCard.id}
          currentBalance={selectedCard.balance}
          onSuccess={fetchCards}
        />
      )}
    </div>
  );
};

export default Dashboard;
