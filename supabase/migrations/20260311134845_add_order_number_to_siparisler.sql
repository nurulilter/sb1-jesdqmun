/*
  # OrderNumber Sütunu Ekleme

  1. Değişiklikler
    - `siparisler` tablosuna `OrderNumber` sütunu ekleniyor
    - OrderNumber UNIQUE olacak (aynı sipariş numarası birden fazla eklenemez)
    
  2. Önemli Notlar
    - OrderNumber Trendyol'dan gelen sipariş numarasıdır
    - Numeric tipinde saklanacak
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'OrderNumber'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "OrderNumber" numeric;
  END IF;
END $$;

-- OrderNumber için unique constraint ekle
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'siparisler_order_number_unique'
    AND table_name = 'siparisler'
  ) THEN
    ALTER TABLE siparisler ADD CONSTRAINT siparisler_order_number_unique UNIQUE ("OrderNumber");
  END IF;
END $$;

-- Index ekle
CREATE INDEX IF NOT EXISTS idx_siparisler_order_number ON siparisler("OrderNumber");