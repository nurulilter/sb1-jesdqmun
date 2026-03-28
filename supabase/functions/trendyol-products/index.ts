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

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const startDateTimestamp = startDate.getTime();
    const endDateTimestamp = endDate.getTime();

    const ordersParams = new URLSearchParams({
      orderByField: 'PackageLastModifiedDate',
      orderByDirection: 'DESC',
      size: '200',
      page: '0',
      startDate: startDateTimestamp.toString(),
      endDate: endDateTimestamp.toString()
    });

    const ordersUrl = `https://apigw.trendyol.com/integration/order/sellers/${sellerId}/orders?${ordersParams.toString()}`;

    console.log('Fetching commission data from orders...');

    const commissionMap: Record<string, number> = {};

    try {
      const ordersResponse = await fetch(ordersUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json',
          'User-Agent': 'TrendyolIntegration/1.0',
          'Accept': 'application/json'
        }
      });

      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json();
        if (ordersData?.content) {
          ordersData.content.forEach((order: any) => {
            if (order.lines) {
              order.lines.forEach((line: any) => {
                const barcode = line.barcode || line.sku;
                const stockCode = line.stockCode || line.merchantSku;
                const commission = line.commission;

                if (commission !== undefined && commission !== null) {
                  if (barcode) commissionMap[barcode] = commission;
                  if (stockCode) commissionMap[stockCode] = commission;
                  if (line.productCode) commissionMap[line.productCode.toString()] = commission;
                }
              });
            }
          });
          console.log('Commission map built with', Object.keys(commissionMap).length, 'entries');
        }
      }
    } catch (err) {
      console.warn('Failed to fetch commission data:', err);
    }

    const params = new URLSearchParams({
      page: '0',
      size: '50'
    });

    const apiUrl = `https://apigw.trendyol.com/integration/product/sellers/${sellerId}/products?${params.toString()}`;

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
        console.error('Full error details:', {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        });

        return new Response(
          JSON.stringify({
            error: 'Trendyol API error',
            details: errorText.substring(0, 500),
            statusCode: response.status,
            statusText: response.statusText,
            requestUrl: apiUrl,
            authMethod: 'Basic Authentication',
            sellerIdUsed: sellerId
          }),
          {
            status: response.status,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const data = await response.json();
      console.log('Data received, content length:', data?.content?.length || 0);
      console.log('Full API response structure:', JSON.stringify({
        hasContent: !!data?.content,
        contentType: Array.isArray(data?.content) ? 'array' : typeof data?.content,
        contentLength: data?.content?.length,
        totalElements: data?.totalElements,
        sampleProduct: data?.content?.[0] ? {
          hasTitle: !!data.content[0].title,
          hasVariants: !!data.content[0].variants,
          variantsLength: data.content[0].variants?.length,
          firstVariant: data.content[0].variants?.[0]
        } : null
      }));

      const products = data?.content?.map((product: any) => {
        const firstVariant = product.variants?.[0];

        let stockCode = 'N/A';

        if (firstVariant?.stockCode) {
          stockCode = firstVariant.stockCode;
        } else if (product.stockCode) {
          stockCode = product.stockCode;
        } else if (product.productCode) {
          stockCode = product.productCode;
        } else if (product.barcode) {
          stockCode = product.barcode;
        }

        const variantCount = product.variants?.length || 0;

        let commission = 10;
        if (product.barcode && commissionMap[product.barcode]) {
          commission = commissionMap[product.barcode];
        } else if (stockCode && commissionMap[stockCode]) {
          commission = commissionMap[stockCode];
        } else if (product.productCode && commissionMap[product.productCode.toString()]) {
          commission = commissionMap[product.productCode.toString()];
        }

        let totalStock = 0;

        if (product.quantity !== undefined && product.quantity !== null) {
          totalStock = product.quantity;
        } else if (product.variants && product.variants.length > 0) {
          totalStock = product.variants.reduce((sum: number, v: any) => sum + (v.quantity || 0), 0);
        }

        const status = product.approved === true ? 'Onaylı' :
                       product.approved === false ? 'Onay Bekliyor' :
                       product.archived === true ? 'Arşivlendi' :
                       'Bilinmiyor';

        const productData = {
          stockCode: stockCode,
          title: product.title || 'No Title',
          variant: variantCount,
          commission: commission,
          status: status,
          stock: totalStock,
          category: product.categoryName || 'Belirtilmemiş',
          brand: product.brandName || product.brand || 'Belirtilmemiş',
          rawQuantity: product.quantity,
          rawVariants: product.variants?.map((v: any) => ({ stockCode: v.stockCode, quantity: v.quantity }))
        };
        console.log('Mapped product:', productData);
        console.log('Product has quantity field:', product.quantity);
        console.log('Product has variants:', !!product.variants, 'count:', product.variants?.length);
        return productData;
      }) || [];

      console.log('Final products array length:', products.length);

      return new Response(
        JSON.stringify({ products, totalElements: data?.totalElements || 0 }),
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

