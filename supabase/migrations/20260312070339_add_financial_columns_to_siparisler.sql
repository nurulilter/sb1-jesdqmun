/*
  # Add Financial Columns to Siparisler Table

  1. New Columns - Financial Data from Settlements Endpoint
    - `paidPrice` (numeric) - Ödenen tutar
    - `commissionAmount` (numeric) - Komisyon tutarı
    - `commissionRate` (numeric) - Komisyon oranı
    - `discountAmount` (numeric) - İndirim tutarı
    - `promotionDiscount` (numeric) - Promosyon indirimi
    - `sellerDiscount` (numeric) - Satıcı indirimi
    - `trendyolDiscount` (numeric) - Trendyol indirimi
    - `refundAmount` (numeric) - İade tutarı
    - `stornoAmount` (numeric) - Storno tutarı
    - `returnAmount` (numeric) - Geri ödeme tutarı
    - `taxAmount` (numeric) - Vergi tutarı
    - `taxRate` (numeric) - Vergi oranı
    - `vatBaseAmount` (numeric) - KDV matrahı
    - `paymentType` (text) - Ödeme tipi
    - `paymentDate` (timestamptz) - Ödeme tarihi
    - `settlementAmount` (numeric) - Mutabakat tutarı
    - `netAmount` (numeric) - Net tutar
    - `cargoPrice` (numeric) - Kargo ücreti
    - `cargoPaymentAmount` (numeric) - Kargo ödeme tutarı
    - `advertisingCost` (numeric) - Reklam maliyeti
    - `quantity` (integer) - Adet
    - `currency` (text) - Para birimi

  2. Notes
    - All amount fields use numeric type for precise decimal calculations
    - These columns will be populated from Trendyol settlements API
*/

DO $$
BEGIN
  -- Add financial columns if they don't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'paidPrice') THEN
    ALTER TABLE siparisler ADD COLUMN paidPrice numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'commissionAmount') THEN
    ALTER TABLE siparisler ADD COLUMN commissionAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'commissionRate') THEN
    ALTER TABLE siparisler ADD COLUMN commissionRate numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'discountAmount') THEN
    ALTER TABLE siparisler ADD COLUMN discountAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'promotionDiscount') THEN
    ALTER TABLE siparisler ADD COLUMN promotionDiscount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'sellerDiscount') THEN
    ALTER TABLE siparisler ADD COLUMN sellerDiscount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'trendyolDiscount') THEN
    ALTER TABLE siparisler ADD COLUMN trendyolDiscount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'refundAmount') THEN
    ALTER TABLE siparisler ADD COLUMN refundAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'stornoAmount') THEN
    ALTER TABLE siparisler ADD COLUMN stornoAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'returnAmount') THEN
    ALTER TABLE siparisler ADD COLUMN returnAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'taxAmount') THEN
    ALTER TABLE siparisler ADD COLUMN taxAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'taxRate') THEN
    ALTER TABLE siparisler ADD COLUMN taxRate numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'vatBaseAmount') THEN
    ALTER TABLE siparisler ADD COLUMN vatBaseAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'paymentType') THEN
    ALTER TABLE siparisler ADD COLUMN paymentType text;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'paymentDate') THEN
    ALTER TABLE siparisler ADD COLUMN paymentDate timestamptz;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'settlementAmount') THEN
    ALTER TABLE siparisler ADD COLUMN settlementAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'netAmount') THEN
    ALTER TABLE siparisler ADD COLUMN netAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'cargoPrice') THEN
    ALTER TABLE siparisler ADD COLUMN cargoPrice numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'cargoPaymentAmount') THEN
    ALTER TABLE siparisler ADD COLUMN cargoPaymentAmount numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'advertisingCost') THEN
    ALTER TABLE siparisler ADD COLUMN advertisingCost numeric;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'quantity') THEN
    ALTER TABLE siparisler ADD COLUMN quantity integer;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'siparisler' AND column_name = 'currency') THEN
    ALTER TABLE siparisler ADD COLUMN currency text;
  END IF;
END $$;