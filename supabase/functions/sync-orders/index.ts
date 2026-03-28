import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type LogLevel = "info" | "success" | "warning" | "error";

type SyncLog = {
  step: string;
  level: LogLevel;
  message: string;
  details?: unknown;
  timestamp: string;
};

type TrendyolOrder = {
  orderNumber?: string;
  orderDate?: string | number;
  totalPrice?: number;
  grossAmount?: number;
  status?: string;
  shipmentAddress?: {
    firstName?: string;
    lastName?: string;
    city?: string;
  };
  [key: string]: any;
};

type TrendyolOrdersResponse = {
  content?: TrendyolOrder[];
  totalPages?: number;
  totalElements?: number;
  size?: number;
  number?: number;
  [key: string]: any;
};

serve(async (req) => {
  console.log('SYNC_ORDERS_STARTED', {
  method: req.method,
  hasAuth: !!req.headers.get('Authorization'),
});
  
  const logs: SyncLog[] = [];

  const addLog = (
    step: string,
    level: LogLevel,
    message: string,
    details?: unknown,
  ) => {
    logs.push({
      step,
      level,
      message,
      details,
      timestamp: new Date().toISOString(),
    });
  };

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({
        success: false,
        error: "Yalnızca POST destekleniyor",
        logs,
      }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }

  try {
    addLog("Başlangıç", "info", "sync-orders fonksiyonu başlatıldı");

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
      addLog("Konfigürasyon", "error", "Supabase environment değişkenleri eksik", {
        hasUrl: !!supabaseUrl,
        hasAnonKey: !!supabaseAnonKey,
        hasServiceRoleKey: !!supabaseServiceRoleKey,
      });

      return new Response(
        JSON.stringify({
          success: false,
          error: "Sunucu yapılandırması eksik",
          errorType: "CONFIG_ERROR",
          logs,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      addLog("Kimlik Doğrulama", "error", "Authorization header eksik veya hatalı");
      return new Response(
        JSON.stringify({
          success: false,
          error: "Authorization header gerekli",
          errorType: "AUTH_HEADER_MISSING",
          logs,
        }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const token = authHeader.replace("Bearer ", "").trim();

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false },
    });

    addLog("Kimlik Doğrulama", "info", "Kullanıcı doğrulanıyor");

    const {
      data: { user },
      error: userError,
    } = await supabaseAdmin.auth.getUser(token);

    if (userError || !user) {
      addLog("Kimlik Doğrulama", "error", "Kullanıcı doğrulanamadı", {
        error: userError?.message,
      });

      return new Response(
        JSON.stringify({
          success: false,
          error: "Kullanıcı doğrulanamadı",
          errorType: "AUTH_FAILED",
          details: userError?.message,
          logs,
        }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    addLog("Kimlik Doğrulama", "success", `Kullanıcı doğrulandı: ${user.email}`, {
      userId: user.id,
    });

    addLog("API Bilgileri", "info", "Trendyol API bilgileri sorgulanıyor");

    const { data: credentials, error: credsError } = await supabaseAdmin
      .from("trendyol_credentials")
      .select("seller_id, api_key, api_secret")
      .eq("user_id", user.id)
      .maybeSingle();

    console.log('SYNC_ORDERS_CREDENTIALS_RESULT', {
    hasCredentials: !!credentials,
    credsError: credsError?.message ?? null,
    userId: user?.id ?? null,
});

    

    if (credsError || !credentials) {
      addLog("API Bilgileri", "error", "Trendyol API bilgileri bulunamadı", {
        error: credsError?.message,
      });

      return new Response(
        JSON.stringify({
          success: false,
          error: "Trendyol API bilgileri bulunamadı",
          errorType: "CREDENTIALS_NOT_FOUND",
          details: credsError?.message,
          logs,
        }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    addLog("API Bilgileri", "success", "Trendyol API bilgileri bulundu", {
      sellerId: credentials.seller_id,
      hasApiKey: !!credentials.api_key,
      hasApiSecret: !!credentials.api_secret,
    });

    // Test endpoint ile hizalı tarih ve sıralama mantığı
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 10);

    const startDateTimestamp = startDate.getTime();
    const endDateTimestamp = endDate.getTime();
    const ORDER_BY_FIELD = "PackageLastModifiedDate";

    addLog(
      "Tarih Aralığı",
      "info",
      `Tarih aralığı belirlendi: ${startDate.toLocaleDateString("tr-TR")} - ${endDate.toLocaleDateString("tr-TR")} (son 10 gün)`,
      {
        startDateTimestamp,
        endDateTimestamp,
        startDateISO: new Date(startDateTimestamp).toISOString(),
        endDateISO: new Date(endDateTimestamp).toISOString(),
        orderByField: ORDER_BY_FIELD,
      },
    );

    const authString = `${credentials.api_key}:${credentials.api_secret}`;
    const encodedCredentials = btoa(authString);

    let allOrders: TrendyolOrder[] = [];
    let currentPage = 0;
    let totalPages = 1;
    const PAGE_SIZE = 200;
    const MAX_PAGES = 500;

    addLog("API İsteği", "info", "Trendyol API'den siparişler çekiliyor");

    while (currentPage < totalPages) {
      const url = new URL(
        `https://api.trendyol.com/sapigw/suppliers/${credentials.seller_id}/orders`,
      );

      url.searchParams.set("page", currentPage.toString());
      url.searchParams.set("size", PAGE_SIZE.toString());
      url.searchParams.set("startDate", startDateTimestamp.toString());
      url.searchParams.set("endDate", endDateTimestamp.toString());
      url.searchParams.set("orderByField", ORDER_BY_FIELD);
      url.searchParams.set("orderByDirection", "DESC");

      const apiUrl = url.toString();
      const maskedUrl = apiUrl.replace(credentials.seller_id, "***SELLER_ID***");

      addLog("API İsteği", "info", `Sayfa ${currentPage + 1}/${totalPages} isteniyor`, {
        url: maskedUrl,
        page: currentPage,
        size: PAGE_SIZE,
        startDate: new Date(startDateTimestamp).toISOString(),
        endDate: new Date(endDateTimestamp).toISOString(),
        orderByField: ORDER_BY_FIELD,
      });

      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: `Basic ${encodedCredentials}`,
          "Content-Type": "application/json",
          "User-Agent": "TrendyolIntegration/1.0",
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorBody: unknown;

        try {
          errorBody = JSON.parse(errorText);
        } catch {
          errorBody = errorText;
        }

        addLog(
          "API İsteği",
          "error",
          `Trendyol API hatası: ${response.status} ${response.statusText}`,
          {
            statusCode: response.status,
            statusText: response.statusText,
            errorBody,
          },
        );

        return new Response(
          JSON.stringify({
            success: false,
            error: "Trendyol API hatası",
            errorType: "TRENDYOL_API_ERROR",
            details: errorBody,
            statusCode: response.status,
            logs,
          }),
          {
            status: response.status,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      const data: TrendyolOrdersResponse = await response.json();

      if (currentPage === 0) {
        totalPages = data.totalPages || 1;

        addLog(
          "API İsteği",
          "success",
          `Toplam ${data.totalElements || 0} sipariş bulundu (${totalPages} sayfa)`,
          {
            apiTotalPages: data.totalPages,
            apiTotalElements: data.totalElements,
            apiPageSize: data.size,
            apiPageNumber: data.number,
          },
        );
      }

      if (data.content && data.content.length > 0) {
        allOrders = allOrders.concat(data.content);

        const firstOrder = data.content[0];
        const lastOrder = data.content[data.content.length - 1];

        addLog(
          "API İsteği",
          "success",
          `Sayfa ${currentPage + 1}/${totalPages}: ${data.content.length} sipariş alındı (toplam: ${allOrders.length})`,
          {
            firstOrderNumber: firstOrder?.orderNumber,
            firstOrderDate: firstOrder?.orderDate
              ? new Date(firstOrder.orderDate).toLocaleString("tr-TR")
              : null,
            firstOrderStatus: firstOrder?.status || null,
            lastOrderNumber: lastOrder?.orderNumber,
            lastOrderDate: lastOrder?.orderDate
              ? new Date(lastOrder.orderDate).toLocaleString("tr-TR")
              : null,
            lastOrderStatus: lastOrder?.status || null,
          },
        );
      } else {
        addLog(
          "API İsteği",
          "warning",
          `Sayfa ${currentPage + 1}/${totalPages}: Sipariş yok, sonraki sayfaya geçiliyor`,
        );
      }

      currentPage++;

      if (currentPage >= MAX_PAGES) {
        addLog(
          "API İsteği",
          "warning",
          `Güvenlik limiti: ${MAX_PAGES} sayfa tarandı, durduruluyor`,
        );
        break;
      }
    }

    addLog("API İsteği", "info", `Döngü tamamlandı - toplam toplanan sipariş: ${allOrders.length}`);

    if (allOrders.length === 0) {
      addLog("Sonuç", "info", "Senkronize edilecek sipariş bulunamadı");

      return new Response(
        JSON.stringify({
          success: true,
          message: "Senkronize edilecek sipariş bulunamadı",
          syncedCount: 0,
          totalPages,
          logs,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    addLog("Veri Dönüşümü", "info", `${allOrders.length} sipariş veritabanı formatına dönüştürülüyor`);

    const ordersToInsert = allOrders
      .filter((order) => !!order?.orderNumber)
      .map((order) => {
        const firstLine = order.lines?.[0] ?? null;
        return {
          seller_id: user.id,
          order_number: order.orderNumber!,
          order_date: order.orderDate
            ? new Date(order.orderDate).toISOString()
            : new Date().toISOString(),
          total_price: order.totalPrice ?? order.grossAmount ?? 0,
          customer_name:
            `${order.shipmentAddress?.firstName || ""} ${order.shipmentAddress?.lastName || ""}`.trim() ||
            "Bilinmeyen",
          city: order.shipmentAddress?.city || "",
          status: order.status || "",
          raw_json: order,
          sku: firstLine?.sku ?? null,
          barcode: firstLine?.barcode ?? null,
          stock_code: firstLine?.stockCode ?? null,
          product_name: firstLine?.productName ?? null,
          product_size: firstLine?.productSize ?? null,
          cargo_provider_name: order.cargoProviderName ?? null,
          cargo_deci: order.cargoDeci ?? null,
          cargo_tracking_number: order.cargoTrackingNumber ?? null,
          cargo_tracking_link: order.cargoTrackingLink ?? null,
        };
      });

    addLog("Veri Dönüşümü", "success", "Siparişler dönüştürüldü", {
      sampleOrder: ordersToInsert[0]
        ? {
            order_number: ordersToInsert[0].order_number,
            order_date: ordersToInsert[0].order_date,
            total_price: ordersToInsert[0].total_price,
            customer_name: ordersToInsert[0].customer_name,
            status: ordersToInsert[0].status,
          }
        : null,
    });

    addLog("Veritabanı", "info", `${ordersToInsert.length} sipariş veritabanına kaydediliyor`);

    const { error: insertError } = await supabaseAdmin
      .from("orders")
      .upsert(ordersToInsert, {
        onConflict: "seller_id,order_number",
        ignoreDuplicates: false,
      });

    if (insertError) {
      addLog("Veritabanı", "error", "Veritabanına kayıt hatası", {
        error: insertError.message,
        code: insertError.code,
        details: insertError.details,
        hint: insertError.hint,
      });

      return new Response(
        JSON.stringify({
          success: false,
          error: "Veritabanına kayıt hatası",
          errorType: "DATABASE_ERROR",
          details: {
            message: insertError.message,
            code: insertError.code,
            details: insertError.details,
            hint: insertError.hint,
          },
          logs,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    addLog("Veritabanı", "success", `${ordersToInsert.length} sipariş başarıyla kaydedildi`);
    addLog("Tamamlandı", "success", "Senkronizasyon başarıyla tamamlandı");

    return new Response(
      JSON.stringify({
        success: true,
        message: "Siparişler başarıyla senkronize edildi",
        syncedCount: ordersToInsert.length,
        totalPages,
        logs,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error('SYNC_ORDERS_FATAL_ERROR', error);
    const err = error instanceof Error ? error : new Error("Bilinmeyen hata");

    return new Response(
      JSON.stringify({
        success: false,
        error: "Sunucu hatası",
        errorType: "UNKNOWN_ERROR",
        message: err.message,
        details: err.stack,
        logs: [
          ...logs,
          {
            step: "Hata",
            level: "error",
            message: "Beklenmeyen bir hata oluştu",
            details: {
              error: err.message,
              stack: err.stack,
            },
            timestamp: new Date().toISOString(),
          },
        ],
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});