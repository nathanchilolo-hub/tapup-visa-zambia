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

    // Authenticate user
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("User not authenticated");
    }

    const { cardType = 'virtual', shippingAddress } = await req.json();

    console.log('Creating Stripe Issuing card:', { userId: user.id, cardType });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Get user profile
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!profile || profile.verification_status !== 'verified') {
      throw new Error("User must complete ID verification first");
    }

    // Create or get cardholder
    let cardholderId = profile.stripe_cardholder_id;
    
    if (!cardholderId) {
      const cardholder = await stripe.issuing.cardholders.create({
        name: user.email?.split('@')[0] || 'User',
        email: user.email,
        phone_number: profile.phone_number || undefined,
        type: 'individual',
        billing: {
          address: {
            line1: '123 Main St',
            city: 'Lusaka',
            state: 'Lusaka',
            postal_code: '10101',
            country: 'ZM',
          },
        },
      });
      
      cardholderId = cardholder.id;
      
      // Update profile with cardholder ID
      await supabaseClient
        .from('profiles')
        .update({ stripe_cardholder_id: cardholderId })
        .eq('id', user.id);
    }

    // Create the card
    const cardParams: any = {
      cardholder: cardholderId,
      currency: 'usd',
      type: cardType,
      status: 'active',
      spending_controls: {
        spending_limits: [
          {
            amount: 100000, // $1000 limit
            interval: 'monthly',
          },
        ],
      },
    };

    if (cardType === 'physical' && shippingAddress) {
      cardParams.shipping = {
        name: user.email?.split('@')[0] || 'User',
        address: shippingAddress,
        service: 'standard',
      };
    }

    const card = await stripe.issuing.cards.create(cardParams);

    console.log('Stripe Issuing card created:', card.id);

    // Get card details (number, exp, cvv are only available immediately after creation)
    const cardDetails = await stripe.issuing.cards.retrieve(card.id, {
      expand: ['number', 'cvc'],
    });

    // Store in database
    const { data: virtualCard, error: dbError } = await supabaseClient
      .from('virtual_cards')
      .insert({
        user_id: user.id,
        card_number: cardDetails.number || card.last4,
        cvv: cardDetails.cvc || '***',
        expiry_date: `20${card.exp_year}-${String(card.exp_month).padStart(2, '0')}-01`,
        id_number: profile.id_number || user.id.substring(0, 10),
        stripe_issuing_card_id: card.id,
        stripe_cardholder_id: cardholderId,
        card_type: cardType,
        status: card.status,
        balance: 0,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      throw dbError;
    }

    return new Response(
      JSON.stringify({
        success: true,
        card: {
          ...virtualCard,
          stripe_card: {
            id: card.id,
            brand: card.brand,
            last4: card.last4,
            exp_month: card.exp_month,
            exp_year: card.exp_year,
            status: card.status,
          }
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error creating issuing card:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create card'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
