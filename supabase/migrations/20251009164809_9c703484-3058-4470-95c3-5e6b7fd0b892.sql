-- Add id_number column to virtual_cards table
ALTER TABLE public.virtual_cards 
ADD COLUMN id_number text UNIQUE;

-- Generate unique 10-digit ID numbers for existing cards
UPDATE public.virtual_cards 
SET id_number = LPAD(FLOOR(RANDOM() * 10000000000)::text, 10, '0')
WHERE id_number IS NULL;

-- Make id_number NOT NULL after populating existing rows
ALTER TABLE public.virtual_cards 
ALTER COLUMN id_number SET NOT NULL;

-- Create transactions table for tracking transfers
CREATE TABLE public.transactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  from_card_id uuid REFERENCES public.virtual_cards(id) ON DELETE CASCADE,
  to_card_id uuid REFERENCES public.virtual_cards(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'completed',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on transactions
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Users can view their own transactions
CREATE POLICY "Users can view their own transactions" 
ON public.transactions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.virtual_cards 
    WHERE id = from_card_id AND user_id = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM public.virtual_cards 
    WHERE id = to_card_id AND user_id = auth.uid()
  )
);

-- Users can create transactions from their own cards
CREATE POLICY "Users can create transactions from their cards" 
ON public.transactions 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.virtual_cards 
    WHERE id = from_card_id AND user_id = auth.uid()
  )
);