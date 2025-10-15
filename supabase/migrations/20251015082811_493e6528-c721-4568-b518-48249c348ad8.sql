-- Add Stripe Issuing fields to virtual_cards table
ALTER TABLE virtual_cards 
ADD COLUMN IF NOT EXISTS stripe_issuing_card_id text,
ADD COLUMN IF NOT EXISTS stripe_cardholder_id text,
ADD COLUMN IF NOT EXISTS card_type text DEFAULT 'virtual' CHECK (card_type IN ('virtual', 'physical'));

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_virtual_cards_stripe_issuing_card_id ON virtual_cards(stripe_issuing_card_id);
CREATE INDEX IF NOT EXISTS idx_virtual_cards_stripe_cardholder_id ON virtual_cards(stripe_cardholder_id);