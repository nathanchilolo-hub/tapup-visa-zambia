import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Send } from 'lucide-react';

interface SendMoneyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fromCardId: string;
  currentBalance: number;
  onSuccess: () => void;
}

const SendMoneyDialog = ({ open, onOpenChange, fromCardId, currentBalance, onSuccess }: SendMoneyDialogProps) => {
  const [recipientId, setRecipientId] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSend = async () => {
    const sendAmount = parseFloat(amount);
    
    if (!recipientId || !sendAmount) {
      toast({
        title: "Missing Information",
        description: "Please enter recipient ID and amount",
        variant: "destructive",
      });
      return;
    }

    if (sendAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    if (sendAmount > currentBalance) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough balance for this transfer",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Find recipient card by ID number
      const { data: recipientCard, error: recipientError } = await supabase
        .from('virtual_cards')
        .select('id, user_id')
        .eq('id_number', recipientId)
        .maybeSingle();

      if (recipientError || !recipientCard) {
        throw new Error('Recipient ID not found');
      }

      // Check if trying to send to self
      const { data: senderCard } = await supabase
        .from('virtual_cards')
        .select('user_id')
        .eq('id', fromCardId)
        .single();

      if (senderCard?.user_id === recipientCard.user_id) {
        throw new Error('Cannot send money to yourself');
      }

      // Deduct from sender
      const { error: deductError } = await supabase
        .from('virtual_cards')
        .update({ balance: currentBalance - sendAmount })
        .eq('id', fromCardId);

      if (deductError) throw deductError;

      // Add to recipient
      const { data: recipientBalance } = await supabase
        .from('virtual_cards')
        .select('balance')
        .eq('id', recipientCard.id)
        .single();

      const { error: addError } = await supabase
        .from('virtual_cards')
        .update({ balance: (recipientBalance?.balance || 0) + sendAmount })
        .eq('id', recipientCard.id);

      if (addError) throw addError;

      // Record transaction
      const { error: txnError } = await supabase
        .from('transactions')
        .insert({
          from_card_id: fromCardId,
          to_card_id: recipientCard.id,
          amount: sendAmount,
          status: 'completed',
        });

      if (txnError) throw txnError;

      toast({
        title: "Money Sent!",
        description: `Successfully sent K${sendAmount.toFixed(2)}`,
      });

      setRecipientId('');
      setAmount('');
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Transfer Failed",
        description: error.message || "Failed to send money",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send Money</DialogTitle>
          <DialogDescription>
            Transfer money to another TapUp card holder
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="recipientId">Recipient Card ID</Label>
            <Input
              id="recipientId"
              placeholder="Enter 10-digit card ID"
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              maxLength={10}
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (K)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              max={currentBalance}
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={loading}
            />
            <p className="text-sm text-muted-foreground">
              Available: K{currentBalance.toFixed(2)}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={loading}
            className="flex-1"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Money
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SendMoneyDialog;
