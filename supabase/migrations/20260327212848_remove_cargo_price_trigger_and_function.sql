
/*
  # Remove cargo price trigger and function from orders table

  ## Summary
  Removes the trigger and function that was automatically updating analytics.cal_cargo_price
  whenever orders table was modified. This caused UPDATE errors during sync operations.

  ## Changes
  - Drop trigger `trg_sync_cal_cargo_price` from public.orders table
  - Drop function `analytics.sync_cal_cargo_price()`

  ## Architecture
  After this migration:
  - public.orders, public.order_items, public.settlements = raw data only, no triggers
  - analytics.cal_cargo_price = independent calculation table, populated separately
  - Sync operations ("Verileri Guncelle") will no longer touch any analytics tables
*/

DROP TRIGGER IF EXISTS trg_sync_cal_cargo_price ON public.orders;

DROP FUNCTION IF EXISTS analytics.sync_cal_cargo_price();
