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

    const { cardId } = await req.json();

    console.log('Fetching card transactions:', { userId: user.id, cardId });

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

    // Get local transactions
    const { data: localTransactions } = await supabaseClient
      .from('transactions')
      .select('*')
      .or(`from_card_id.eq.${cardId},to_card_id.eq.${cardId}`)
      .order('created_at', { ascending: false });

    // If card has Stripe issuing ID, get Stripe transactions
    let stripeTransactions = [];
    if (card.stripe_issuing_card_id) {
      const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
        apiVersion: "2024-06-20",
      });

      const transactions = await stripe.issuing.transactions.list({
        card: card.stripe_issuing_card_id,
        limit: 100,
      });

      stripeTransactions = transactions.data.map((txn: any) => ({
        id: txn.id,
        amount: txn.amount / 100, // Convert from cents
        currency: txn.currency,
        merchant: txn.merchant_data?.name || 'Unknown',
        category: txn.merchant_data?.category || 'other',
        status: txn.type,
        created_at: new Date(txn.created * 1000).toISOString(),
        type: txn.type,
      }));
    }

    console.log('Transactions fetched:', {
      local: localTransactions?.length || 0,
      stripe: stripeTransactions.length,
    });

    return new Response(
      JSON.stringify({
        success: true,
        transactions: {
          local: localTransactions || [],
          stripe: stripeTransactions,
          total: (localTransactions?.length || 0) + stripeTransactions.length,
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error fetching transactions:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch transactions'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
