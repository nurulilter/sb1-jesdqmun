/*
  # Fix cargo_deci Backfill - Correct Field Name

  ## Problem
  Previous backfill migration used `raw_json->>'cargoSize'` but the actual
  field name in Trendyol API response is `cargoDeci`.

  ## Changes
  - Updates all orders where cargo_deci IS NULL
  - Reads from `raw_json->>'cargoDeci'` (correct field name)
  - Casts to numeric safely
*/

UPDATE public.orders
SET cargo_deci = (raw_json->>'cargoDeci')::numeric
WHERE cargo_deci IS NULL
  AND raw_json IS NOT NULL
  AND raw_json->>'cargoDeci' IS NOT NULL
  AND raw_json->>'cargoDeci' != '';
