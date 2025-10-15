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

    const { cardId, status } = await req.json();

    if (!['active', 'inactive', 'canceled'].includes(status)) {
      throw new Error("Invalid status. Must be 'active', 'inactive', or 'canceled'");
    }

    console.log('Updating card status:', { userId: user.id, cardId, status });

    // Validate card belongs to user
    const { data: card } = await supabaseClient
      .from('virtual_cards')
      .select('*')
      .eq('id', cardId)
      .eq('user_id', user.id)
      .single();

    if (!card) {
      throw new Error("Card not found");
    }

    // Update Stripe card if it exists
    if (card.stripe_issuing_card_id) {
      const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
        apiVersion: "2025-08-27.basil",
      });

      await stripe.issuing.cards.update(card.stripe_issuing_card_id, {
        status: status,
      });
    }

    // Update local database
    const { data: updatedCard, error: updateError } = await supabaseClient
      .from('virtual_cards')
      .update({
        status: status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', cardId)
      .select()
      .single();

    if (updateError) throw updateError;

    console.log('Card status updated successfully:', updatedCard);

    return new Response(
      JSON.stringify({
        success: true,
        card: updatedCard,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error updating card status:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update card status'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
