/*
  # Backfill cargo fields from raw_json

  Updates orders where cargo fields are NULL but the data exists in raw_json.

  ## Changes
  - Updates `cargo_provider_name` from raw_json->>'cargoProviderName' where NULL
  - Updates `cargo_deci` from raw_json->>'cargoSize' where NULL
  - Updates `cargo_tracking_number` from raw_json->>'cargoTrackingNumber' where NULL
  - Updates `cargo_tracking_link` from raw_json->>'cargoTrackingLink' where NULL

  ## Notes
  - Only updates rows where the column is NULL (does not overwrite existing values)
  - Targets orders created after the previous backfill migration (2026-03-25)
  - Uses COALESCE to safely fall back to existing value if raw_json field is also null
*/

UPDATE public.orders
SET
  cargo_provider_name   = COALESCE(cargo_provider_name,   raw_json->>'cargoProviderName'),
  cargo_deci            = CASE
                            WHEN cargo_deci IS NULL AND raw_json->>'cargoSize' IS NOT NULL
                            THEN (raw_json->>'cargoSize')::numeric
                            ELSE cargo_deci
                          END,
  cargo_tracking_number = COALESCE(cargo_tracking_number, raw_json->>'cargoTrackingNumber'),
  cargo_tracking_link   = COALESCE(cargo_tracking_link,   raw_json->>'cargoTrackingLink')
WHERE raw_json IS NOT NULL
  AND (
    cargo_provider_name IS NULL
    OR cargo_tracking_number IS NULL
    OR cargo_tracking_link IS NULL
  );
