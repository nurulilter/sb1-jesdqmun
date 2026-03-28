import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";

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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      global: {
        headers: { Authorization: req.headers.get('Authorization')! },
      },
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Kullanıcı doğrulanamadı',
          details: userError?.message
        }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: credentials, error: credsError } = await supabase
      .from('trendyol_credentials')
      .select('seller_id, api_key, api_secret')
      .eq('user_id', user.id)
      .maybeSingle();

    if (credsError || !credentials) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Trendyol API bilgileri bulunamadı'
        }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const authString = `${credentials.api_key}:${credentials.api_secret}`;
    const encodedCredentials = btoa(authString);

    const params = new URLSearchParams({
      orderByField: 'PackageLastModifiedDate',
      orderByDirection: 'DESC',
      size: '200',
      page: '0'
    });

    const apiUrl = `https://api.trendyol.com/sapigw/suppliers/${credentials.seller_id}/orders?${params.toString()}`;

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${encodedCredentials}`,
        'Content-Type': 'application/json',
        'User-Agent': 'TrendyolIntegration/1.0',
        'Accept': 'application/json'
      }
    });

    const data = await response.json();

    return new Response(
      JSON.stringify({
        success: true,
        apiResponse: {
          totalPages: data.totalPages,
          totalElements: data.totalElements,
          size: data.size,
          number: data.number,
          numberOfElements: data.numberOfElements,
          first: data.first,
          last: data.last,
          empty: data.empty,
          orderCount: data.content?.length || 0
        },
        fullResponse: data
      }, null, 2),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Debug Function Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Sunucu hatası',
        message: error instanceof Error ? error.message : 'Bilinmeyen hata'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
