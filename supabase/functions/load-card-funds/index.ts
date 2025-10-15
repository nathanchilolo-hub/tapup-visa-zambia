import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.74.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("User not authenticated");
    }

    const { cardId, amount, paymentMethodId } = await req.json();

    console.log('Loading funds to card:', { userId: user.id, cardId, amount });

    // Validate card belongs to user
    const { data: card } = await supabaseClient
      .from('virtual_cards')
      .select('*')
      .eq('id', cardId)
      .eq('user_id', user.id)
      .single();

    if (!card || !card.stripe_issuing_card_id) {
      throw new Error("Card not found or not linked to Stripe");
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // In production, you would:
    // 1. Charge the user's payment method
    // 2. Load funds into Stripe Treasury
    // 3. Update card balance
    
    // For now, simulate fund loading
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      payment_method: paymentMethodId,
      confirm: true,
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never',
      },
      description: `Load funds to card ${card.card_number.slice(-4)}`,
    });

    if (paymentIntent.status !== 'succeeded') {
      throw new Error("Payment failed");
    }

    // Update card balance
    const { data: updatedCard, error: updateError } = await supabaseClient
      .from('virtual_cards')
      .update({
        balance: Number(card.balance) + amount,
        updated_at: new Date().toISOString(),
      })
      .eq('id', cardId)
      .select()
      .single();

    if (updateError) throw updateError;

    // Record transaction
    await supabaseClient
      .from('transactions')
      .insert({
        to_card_id: cardId,
        amount: amount,
        status: 'completed',
      });

    console.log('Funds loaded successfully:', updatedCard);

    return new Response(
      JSON.stringify({
        success: true,
        card: updatedCard,
        payment: {
          id: paymentIntent.id,
          amount: amount,
          status: paymentIntent.status,
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error loading funds:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load funds'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
