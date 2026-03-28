import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { sellerId, apiKey, apiSecret, page = 0, size = 50 } = await req.json();

    if (!sellerId || !apiKey || !apiSecret) {
      return new Response(
        JSON.stringify({ error: 'Missing credentials' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const credentials = btoa(`${apiKey}:${apiSecret}`);
    const apiUrl = `https://api.trendyol.com/sapigw/suppliers/${sellerId}/products?page=${page}&size=${size}`;

    console.log('Fetching from:', apiUrl);

    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'tr-TR,tr;q=0.9',
          'Referer': 'https://selleroffice.trendyol.com/',
          'Origin': 'https://selleroffice.trendyol.com',
        },
      });

      console.log('Response status:', response.status);

      const responseText = await response.text();
      console.log('Response preview:', responseText.substring(0, 200));

      if (!response.ok) {
        return new Response(
          JSON.stringify({
            error: 'Trendyol API error',
            status: response.status,
            details: responseText.substring(0, 1000),
            url: apiUrl,
          }),
          {
            status: response.status,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        return new Response(
          JSON.stringify({
            error: 'Invalid JSON response',
            details: responseText.substring(0, 500),
          }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const products = data?.content?.map((product: any) => ({
        stockCode: product.variants?.[0]?.stockCode || 'N/A',
        title: product.title,
      })) || [];

      return new Response(
        JSON.stringify({
          products,
          totalElements: data?.totalElements || 0,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    } catch (fetchError) {
      console.error('Fetch error:', fetchError);
      return new Response(
        JSON.stringify({
          error: 'Network error',
          details: fetchError instanceof Error ? fetchError.message : 'Unknown error',
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal error',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
