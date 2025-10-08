import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { transactionId } = await req.json();

    console.log('Verifying payment:', { transactionId });

    if (!transactionId) {
      throw new Error('Transaction ID is required');
    }

    // In production, this would check the actual payment status from mobile money provider
    // For now, we'll simulate a successful payment after a delay
    
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate successful payment
    const paymentStatus = {
      transactionId,
      status: 'completed',
      amount: 10.00,
      currency: 'ZMW',
      timestamp: new Date().toISOString()
    };

    console.log('Payment verified:', paymentStatus);

    return new Response(
      JSON.stringify({
        success: true,
        payment: paymentStatus
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Payment verification error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Payment verification failed'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
