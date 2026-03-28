
/*
  # Drop cargo price triggers and functions

  Removes the broken trigger and function that were causing errors:
  - Drops `trg_update_cargo_price` trigger from `orders` table
  - Drops `update_cargo_price()` function (broken - references wrong column names)
  - Drops `calculate_cargo_price()` function (no trigger was using it)

  This allows sync-orders and other operations to insert/update orders without errors.
*/

DROP TRIGGER IF EXISTS trg_update_cargo_price ON public.orders;
DROP TRIGGER IF EXISTS trg_calculate_cargo_price ON public.orders;

DROP FUNCTION IF EXISTS public.update_cargo_price();
DROP FUNCTION IF EXISTS public.calculate_cargo_price();
