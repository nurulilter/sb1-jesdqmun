/*
  # Add product columns to orders table

  orders tablosuna lines[0] JSON verisinden alinacak urun bilgisi sutunlari ekleniyor.

  1. Yeni Sutunlar
    - sku (text) - Urun SKU kodu
    - barcode (text) - Urun barkodu
    - stock_code (text) - Stok kodu (merchantSku)
    - product_name (text) - Urun adi
    - product_size (text) - Urun bedeni/boyutu

  2. Backfill
    - Mevcut kayitlar lines sütununun ilk elemanindaki verilerle dolduruluyor
*/

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS sku text,
  ADD COLUMN IF NOT EXISTS barcode text,
  ADD COLUMN IF NOT EXISTS stock_code text,
  ADD COLUMN IF NOT EXISTS product_name text,
  ADD COLUMN IF NOT EXISTS product_size text;

UPDATE public.orders
SET
  sku          = lines->0->>'sku',
  barcode      = lines->0->>'barcode',
  stock_code   = lines->0->>'stockCode',
  product_name = lines->0->>'productName',
  product_size = lines->0->>'productSize'
WHERE lines IS NOT NULL AND jsonb_array_length(lines) > 0;
