import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const logs: string[] = [];

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { userId } = await req.json();
    if (!userId) {
      return new Response(
        JSON.stringify({ success: false, error: "userId gerekli" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: credentials, error: credsError } = await supabase
      .from("trendyol_credentials")
      .select("seller_id, api_key, api_secret")
      .eq("user_id", userId)
      .maybeSingle();

    if (credsError || !credentials) {
      return new Response(
        JSON.stringify({ success: false, error: "API bilgileri bulunamadı", details: credsError?.message }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const endDate = Date.now();
    const startDate = endDate - 10 * 24 * 60 * 60 * 1000;

    const params = new URLSearchParams({
      startDate: startDate.toString(),
      endDate: endDate.toString(),
      page: "0",
      size: "50",
    });

    const apiUrl = `https://api.trendyol.com/sapigw/suppliers/${credentials.seller_id}/orders?${params.toString()}`;
    const maskedUrl = apiUrl.replace(credentials.seller_id, "***SELLER_ID***");
    logs.push(`API URL: ${maskedUrl}`);

    const authString = `${credentials.api_key}:${credentials.api_secret}`;
    const encodedCredentials = btoa(authString);

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Basic ${encodedCredentials}`,
        "Content-Type": "application/json",
        "User-Agent": "TrendyolIntegration/1.0",
        Accept: "application/json",
      },
    });

    const rawText = await response.text();
    logs.push(`HTTP Status: ${response.status}`);

    if (!response.ok) {
      logs.push(`Hata cevabı: ${rawText.slice(0, 500)}`);
      return new Response(
        JSON.stringify({ success: false, error: "Trendyol API hatası", statusCode: response.status, logs }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let data: any;
    try {
      data = JSON.parse(rawText);
    } catch {
      logs.push(`JSON parse hatası. Ham cevap: ${rawText.slice(0, 500)}`);
      return new Response(
        JSON.stringify({ success: false, error: "JSON parse hatası", logs }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const content = data.content || [];
    logs.push(`Toplam dönen sipariş: ${content.length}, totalElements: ${data.totalElements}, totalPages: ${data.totalPages}`);

    const first3 = content.slice(0, 3).map((o: any) => ({
      orderNumber: o.orderNumber,
      status: o.shipmentPackageStatus,
      orderDate: o.orderDate,
    }));
    logs.push(`İlk 3 sipariş: ${JSON.stringify(first3)}`);

    if (content.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "Sipariş bulunamadı", count: 0, logs }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const orderNumbers = content.map((o: any) => ({
      order_number: o.orderNumber,
      created_at: new Date().toISOString(),
    }));

    const { error: insertError } = await supabase
      .from("test_orders")
      .upsert(orderNumbers, { onConflict: "order_number", ignoreDuplicates: true });

    if (insertError) {
      logs.push(`DB hata: ${insertError.message}`);
      return new Response(
        JSON.stringify({ success: false, error: "DB kayıt hatası", details: insertError.message, logs }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    logs.push(`${orderNumbers.length} sipariş numarası test_orders tablosuna yazıldı`);

    return new Response(
      JSON.stringify({ success: true, count: orderNumbers.length, logs }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    logs.push(`Beklenmeyen hata: ${error instanceof Error ? error.message : String(error)}`);
    return new Response(
      JSON.stringify({ success: false, error: "Sunucu hatası", logs }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
