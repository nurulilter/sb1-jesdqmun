/*
  # Create Trigger: Auto-update analytics.cal_cargo_price on orders INSERT/UPDATE

  ## Summary
  When records are inserted or updated in public.orders, this trigger
  automatically syncs analytics.cal_cargo_price by:
    1. Upserting rows from public.orders into analytics.cal_cargo_price
       (seller_id, order_number, total_price, cargo_deci, cargo_provider_name)
    2. Recalculating calculated_cargo_fee using ty_cargo_barem and
       ty_cargo_fiyat_listesi lookup tables

  ## Trigger Details
  - Fires AFTER INSERT OR UPDATE on public.orders
  - FOR EACH STATEMENT (runs once per batch, not per row)
  - Does NOT touch public.orders (only SELECT)

  ## Calculation Logic
  - total_price 0–199.99   → ty_cargo_barem WHERE total_price_min_tutar = 0
  - total_price 200–349.99 → ty_cargo_barem WHERE total_price_min_tutar = 200
  - total_price 350+        → ty_cargo_fiyat_listesi WHERE cargo_deci = ROUND(cargo_deci)
  - Cargo provider matched with ILIKE fuzzy patterns
*/

CREATE OR REPLACE FUNCTION analytics.sync_cal_cargo_price()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO analytics.cal_cargo_price (
    seller_id,
    order_number,
    cargo_provider_name,
    cargo_deci,
    total_price,
    calculated_at
  )
  SELECT
    o.seller_id,
    o.order_number,
    o.cargo_provider_name,
    o.cargo_deci,
    o.total_price,
    now()
  FROM public.orders o
  ON CONFLICT (seller_id, order_number)
  DO UPDATE SET
    cargo_provider_name = EXCLUDED.cargo_provider_name,
    cargo_deci          = EXCLUDED.cargo_deci,
    total_price         = EXCLUDED.total_price,
    calculated_at       = now();

  UPDATE analytics.cal_cargo_price AS cal
  SET calculated_cargo_fee = CASE

    WHEN cal.total_price <= 199.99 THEN (
      SELECT CASE
        WHEN cal.cargo_provider_name ILIKE '%trendyol%express%'
          THEN b."Trendyol Express Marketplace"
        WHEN cal.cargo_provider_name ILIKE '%aras%'
          THEN b."Aras Kargo Marketplace"
        WHEN cal.cargo_provider_name ILIKE '%yurtici%'
          OR cal.cargo_provider_name ILIKE '%yurt içi%'
          THEN b.yurtici_kargo
        WHEN cal.cargo_provider_name ILIKE '%surat%'
          THEN b.surat_kargo
        WHEN cal.cargo_provider_name ILIKE '%ptt%'
          THEN b.ptt
        WHEN cal.cargo_provider_name ILIKE '%kolay%'
          THEN b.kolay_gelsin
        WHEN cal.cargo_provider_name ILIKE '%dhl%'
          THEN b.dhl
        ELSE NULL
      END
      FROM public.ty_cargo_barem b
      WHERE b.total_price_min_tutar = 0
      LIMIT 1
    )

    WHEN cal.total_price > 199.99 AND cal.total_price <= 349.99 THEN (
      SELECT CASE
        WHEN cal.cargo_provider_name ILIKE '%trendyol%express%'
          THEN b."Trendyol Express Marketplace"
        WHEN cal.cargo_provider_name ILIKE '%aras%'
          THEN b."Aras Kargo Marketplace"
        WHEN cal.cargo_provider_name ILIKE '%yurtici%'
          OR cal.cargo_provider_name ILIKE '%yurt içi%'
          THEN b.yurtici_kargo
        WHEN cal.cargo_provider_name ILIKE '%surat%'
          THEN b.surat_kargo
        WHEN cal.cargo_provider_name ILIKE '%ptt%'
          THEN b.ptt
        WHEN cal.cargo_provider_name ILIKE '%kolay%'
          THEN b.kolay_gelsin
        WHEN cal.cargo_provider_name ILIKE '%dhl%'
          THEN b.dhl
        ELSE NULL
      END
      FROM public.ty_cargo_barem b
      WHERE b.total_price_min_tutar = 200
      LIMIT 1
    )

    WHEN cal.total_price > 349.99 THEN (
      SELECT CASE
        WHEN cal.cargo_provider_name ILIKE '%trendyol%express%'
          THEN f."Trendyol Express Marketplace"
        WHEN cal.cargo_provider_name ILIKE '%aras%'
          THEN f."Aras Kargo Marketplace"
        WHEN cal.cargo_provider_name ILIKE '%yurtici%'
          OR cal.cargo_provider_name ILIKE '%yurt içi%'
          THEN f.yurtici_kargo
        WHEN cal.cargo_provider_name ILIKE '%surat%'
          THEN f.surat_kargo
        WHEN cal.cargo_provider_name ILIKE '%ptt%'
          THEN f.ptt
        WHEN cal.cargo_provider_name ILIKE '%kolay%'
          THEN f.kolay_gelsin
        WHEN cal.cargo_provider_name ILIKE '%dhl%'
          THEN f.dhl
        ELSE NULL
      END
      FROM public.ty_cargo_fiyat_listesi f
      WHERE f.cargo_deci = ROUND(cal.cargo_deci)
      LIMIT 1
    )

    ELSE NULL
  END,
  calculated_at = now();

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_cal_cargo_price ON public.orders;

CREATE TRIGGER trg_sync_cal_cargo_price
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH STATEMENT
  EXECUTE FUNCTION analytics.sync_cal_cargo_price();
