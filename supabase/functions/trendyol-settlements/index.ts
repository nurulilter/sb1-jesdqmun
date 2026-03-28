import { createClient } from "npm:@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface SettlementData {
  orderNumber: string;
  paidPrice?: number;
  commissionAmount?: number;
  commissionRate?: number;
  discountAmount?: number;
  promotionDiscount?: number;
  sellerDiscount?: number;
  trendyolDiscount?: number;
  refundAmount?: number;
  stornoAmount?: number;
  returnAmount?: number;
  taxAmount?: number;
  taxRate?: number;
  vatBaseAmount?: number;
  paymentType?: string;
  paymentDate?: number;
  settlementAmount?: number;
  netAmount?: number;
  cargoPrice?: number;
  cargoPaymentAmount?: number;
  advertisingCost?: number;
  quantity?: number;
  currency?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Authorization header required");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token);

    if (userError || !user) {
      throw new Error("Unauthorized");
    }

    // Get Trendyol credentials
    const { data: credentials, error: credError } = await supabaseClient
      .from("trendyol_credentials")
      .select("api_key, api_secret, seller_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (credError || !credentials) {
      throw new Error("Trendyol credentials not found");
    }

    const basicAuth = btoa(`${credentials.api_key}:${credentials.api_secret}`);

    // Get all order numbers from siparisler table
    const { data: orders, error: ordersError } = await supabaseClient
      .from("siparisler")
      .select('"OrderNumber"')
      .eq("user_id", user.id);

    if (ordersError) {
      throw new Error(`Failed to fetch orders: ${ordersError.message}`);
    }

    if (!orders || orders.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "No orders found to update",
          updated: 0
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Fetch settlements data from Trendyol API
    const startDate = Date.now() - (90 * 24 * 60 * 60 * 1000); // Last 90 days
    const endDate = Date.now();

    const settlementsUrl = `https://apigw.trendyol.com/integration/finance/che/sellers/${credentials.seller_id}/settlements?startDate=${startDate}&endDate=${endDate}`;

    const settlementsResponse = await fetch(settlementsUrl, {
      method: "GET",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
    });

    if (!settlementsResponse.ok) {
      throw new Error(`Trendyol API error: ${settlementsResponse.status}`);
    }

    const settlementsData = await settlementsResponse.json();

    let updatedCount = 0;
    const settlements = settlementsData.content || [];

    // Update each order with settlement data
    for (const order of orders) {
      const orderNumber = order.OrderNumber;

      // Find settlement data for this order
      const settlement = settlements.find((s: any) =>
        s.orderNumber === orderNumber || s.OrderNumber === orderNumber
      );

      if (settlement) {
        const updateData: any = {};

        if (settlement.paidPrice !== undefined) updateData.paidprice = settlement.paidPrice;
        if (settlement.commissionAmount !== undefined) updateData.commissionamount = settlement.commissionAmount;
        if (settlement.commissionRate !== undefined) updateData.commissionrate = settlement.commissionRate;
        if (settlement.discountAmount !== undefined) updateData.discountamount = settlement.discountAmount;
        if (settlement.promotionDiscount !== undefined) updateData.promotiondiscount = settlement.promotionDiscount;
        if (settlement.sellerDiscount !== undefined) updateData.sellerdiscount = settlement.sellerDiscount;
        if (settlement.trendyolDiscount !== undefined) updateData.trendyoldiscount = settlement.trendyolDiscount;
        if (settlement.refundAmount !== undefined) updateData.refundamount = settlement.refundAmount;
        if (settlement.stornoAmount !== undefined) updateData.stornoamount = settlement.stornoAmount;
        if (settlement.returnAmount !== undefined) updateData.returnamount = settlement.returnAmount;
        if (settlement.taxAmount !== undefined) updateData.taxamount = settlement.taxAmount;
        if (settlement.taxRate !== undefined) updateData.taxrate = settlement.taxRate;
        if (settlement.vatBaseAmount !== undefined) updateData.vatbaseamount = settlement.vatBaseAmount;
        if (settlement.paymentType) updateData.paymenttype = settlement.paymentType;
        if (settlement.paymentDate) {
          updateData.paymentdate = new Date(settlement.paymentDate).toISOString();
        }
        if (settlement.settlementAmount !== undefined) updateData.settlementamount = settlement.settlementAmount;
        if (settlement.netAmount !== undefined) updateData.netamount = settlement.netAmount;
        if (settlement.cargoPrice !== undefined) updateData.cargoprice = settlement.cargoPrice;
        if (settlement.cargoPaymentAmount !== undefined) updateData.cargopaymentamount = settlement.cargoPaymentAmount;
        if (settlement.advertisingCost !== undefined) updateData.advertisingcost = settlement.advertisingCost;
        if (settlement.quantity !== undefined) updateData.quantity = settlement.quantity;
        if (settlement.currency) updateData.currency = settlement.currency;

        if (Object.keys(updateData).length > 0) {
          const { error: updateError } = await supabaseClient
            .from("siparisler")
            .update(updateData)
            .eq("OrderNumber", orderNumber)
            .eq("user_id", user.id);

          if (!updateError) {
            updatedCount++;
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        totalOrders: orders.length,
        updated: updatedCount,
        message: `Updated ${updatedCount} out of ${orders.length} orders with settlement data`
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
