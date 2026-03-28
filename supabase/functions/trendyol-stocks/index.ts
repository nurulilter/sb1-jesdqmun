import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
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
    const { sellerId, apiKey, apiSecret } = await req.json();

    if (!sellerId || !apiKey || !apiSecret) {
      return new Response(
        JSON.stringify({ error: 'Missing required credentials' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const authString = `${apiKey}:${apiSecret}`;
    const credentials = btoa(authString);

    const apiUrl = `https://stageapigw.trendyol.com/integration/ecgw/v1/${sellerId}/stocks`;

    console.log('Making request to:', apiUrl);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json',
          'User-Agent': 'TrendyolIntegration/1.0',
          'Accept': 'application/json'
        },
        signal: controller.signal,
        keepalive: true
      });

      clearTimeout(timeoutId);

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);

        return new Response(
          JSON.stringify({
            error: 'Trendyol Stock API error',
            details: errorText.substring(0, 500),
            statusCode: response.status,
            statusText: response.statusText,
            requestUrl: apiUrl,
          }),
          {
            status: response.status,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const data = await response.json();
      console.log('Stock data received (full):', JSON.stringify(data));

      const stocksMap: Record<string, number> = {};

      if (Array.isArray(data)) {
        data.forEach((item: any) => {
          const barcode = item.barcode || item.stockCode || item.sku;
          const quantity = item.quantity ?? item.stock ?? item.availableStock ?? 0;

          if (barcode) {
            stocksMap[barcode] = typeof quantity === 'number' ? quantity : 0;
          }
        });
      } else if (data.content && Array.isArray(data.content)) {
        data.content.forEach((item: any) => {
          const barcode = item.barcode || item.stockCode || item.sku;
          const quantity = item.quantity ?? item.stock ?? item.availableStock ?? 0;

          if (barcode) {
            stocksMap[barcode] = typeof quantity === 'number' ? quantity : 0;
          }
        });
      } else if (data.items && Array.isArray(data.items)) {
        data.items.forEach((item: any) => {
          const barcode = item.barcode || item.stockCode || item.sku;
          const quantity = item.quantity ?? item.stock ?? item.availableStock ?? 0;

          if (barcode) {
            stocksMap[barcode] = typeof quantity === 'number' ? quantity : 0;
          }
        });
      }

      console.log(`Processed ${Object.keys(stocksMap).length} stock items`);
      console.log('Sample stocks:', JSON.stringify(Object.entries(stocksMap).slice(0, 5)));

      return new Response(
        JSON.stringify({
          stocks: stocksMap,
          totalCount: Object.keys(stocksMap).length,
          rawDataStructure: {
            isArray: Array.isArray(data),
            hasContent: !!data.content,
            hasItems: !!data.items,
            keys: Object.keys(data).slice(0, 10)
          }
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    } catch (fetchError) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        console.error('Request timeout');
        return new Response(
          JSON.stringify({
            error: 'Request timeout',
            details: 'The request took too long to complete (30 seconds)'
          }),
          {
            status: 504,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      throw fetchError;
    }

  } catch (error) {
    console.error('Function Error:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
