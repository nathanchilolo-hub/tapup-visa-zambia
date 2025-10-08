import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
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
    const { phoneNumber, provider, amount } = await req.json();

    console.log('Initiating payment:', { phoneNumber, provider, amount });

    // Validate inputs
    if (!phoneNumber || !provider || !amount) {
      throw new Error('Missing required fields');
    }

    // In production, this would integrate with actual mobile money APIs
    // For now, we'll simulate the payment process
    
    // Simulate payment initiation delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Generate a mock transaction ID
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Log the payment attempt
    console.log('Payment initiated:', {
      transactionId,
      phoneNumber,
      provider,
      amount,
      status: 'pending'
    });

    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        transactionId,
        message: `Payment request sent to ${phoneNumber}. Please check your phone to approve the payment.`,
        status: 'pending'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Payment error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Payment initiation failed'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
