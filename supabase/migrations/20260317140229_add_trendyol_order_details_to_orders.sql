/*
  # Orders Tablosuna Trendyol Sipariş Detaylarını Ekleme

  1. Yeni Sütunlar
    - Sipariş Durumu ve Tarihler:
      - `shipment_package_status` (text) - Kargo paket durumu
      - `order_date_timestamp` (bigint) - Sipariş tarihi (epoch timestamp)
      - `last_modified_date` (bigint) - Son değişiklik tarihi (epoch timestamp)
    
    - Müşteri Bilgileri:
      - `customer_first_name` (text) - Müşteri adı
      - `customer_last_name` (text) - Müşteri soyadı
      - `customer_email` (text) - Müşteri e-postası
      - `customer_id` (bigint) - Müşteri ID
    
    - Adres Bilgileri:
      - `shipment_address` (jsonb) - Teslimat adresi (tüm detaylar)
      - `invoice_address` (jsonb) - Fatura adresi (tüm detaylar)
    
    - Kargo Bilgileri:
      - `cargo_provider_name` (text) - Kargo firması adı
      - `cargo_tracking_number` (text) - Kargo takip numarası
      - `cargo_tracking_link` (text) - Kargo takip linki
      - `cargo_sender_number` (text) - Kargo gönderen numarası
    
    - Finansal Bilgiler:
      - `total_discount` (numeric) - Toplam indirim
      - `currency_code` (text) - Para birimi kodu
    
    - Sipariş Detayları:
      - `lines` (jsonb) - Sipariş kalemleri (ürün detayları)
      - `package_histories` (jsonb) - Paket geçmişi
      - `trendyol_order_id` (bigint) - Trendyol sipariş ID
    
    - Teslimat Bilgileri:
      - `delivery_type` (text) - Teslimat tipi
      - `fast_delivery` (boolean) - Hızlı teslimat
      - `estimated_delivery_start_date` (bigint) - Tahmini teslimat başlangıç
      - `estimated_delivery_end_date` (bigint) - Tahmini teslimat bitiş
    
  2. Önemli Notlar
    - Mevcut `order_date`, `total_price`, `customer_name`, `city`, `status` sütunları korunuyor
    - JSON alanlar JSONB olarak saklanıyor (performans için)
    - Trendyol timestamp'leri bigint olarak saklanıyor (epoch time)
    - `raw_json` sütunu tüm API response'u saklayacak
    
  3. İndeksler
    - Sık sorgulanan alanlar için performans indeksleri ekleniyor
*/

-- Sipariş durumu ve tarihler
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'shipment_package_status'
  ) THEN
    ALTER TABLE orders ADD COLUMN shipment_package_status text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'order_date_timestamp'
  ) THEN
    ALTER TABLE orders ADD COLUMN order_date_timestamp bigint;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'last_modified_date'
  ) THEN
    ALTER TABLE orders ADD COLUMN last_modified_date bigint;
  END IF;
END $$;

-- Müşteri bilgileri
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_first_name'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_first_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_last_name'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_last_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_email'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_email text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_id bigint;
  END IF;
END $$;

-- Adres bilgileri (JSONB)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'shipment_address'
  ) THEN
    ALTER TABLE orders ADD COLUMN shipment_address jsonb;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'invoice_address'
  ) THEN
    ALTER TABLE orders ADD COLUMN invoice_address jsonb;
  END IF;
END $$;

-- Kargo bilgileri
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'cargo_provider_name'
  ) THEN
    ALTER TABLE orders ADD COLUMN cargo_provider_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'cargo_tracking_number'
  ) THEN
    ALTER TABLE orders ADD COLUMN cargo_tracking_number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'cargo_tracking_link'
  ) THEN
    ALTER TABLE orders ADD COLUMN cargo_tracking_link text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'cargo_sender_number'
  ) THEN
    ALTER TABLE orders ADD COLUMN cargo_sender_number text;
  END IF;
END $$;

-- Finansal bilgiler
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'total_discount'
  ) THEN
    ALTER TABLE orders ADD COLUMN total_discount numeric DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'currency_code'
  ) THEN
    ALTER TABLE orders ADD COLUMN currency_code text DEFAULT 'TRY';
  END IF;
END $$;

-- Sipariş detayları (JSONB)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'lines'
  ) THEN
    ALTER TABLE orders ADD COLUMN lines jsonb;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'package_histories'
  ) THEN
    ALTER TABLE orders ADD COLUMN package_histories jsonb;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'trendyol_order_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN trendyol_order_id bigint;
  END IF;
END $$;

-- Teslimat bilgileri
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'delivery_type'
  ) THEN
    ALTER TABLE orders ADD COLUMN delivery_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'fast_delivery'
  ) THEN
    ALTER TABLE orders ADD COLUMN fast_delivery boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'estimated_delivery_start_date'
  ) THEN
    ALTER TABLE orders ADD COLUMN estimated_delivery_start_date bigint;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'estimated_delivery_end_date'
  ) THEN
    ALTER TABLE orders ADD COLUMN estimated_delivery_end_date bigint;
  END IF;
END $$;

-- Performans indeksleri
CREATE INDEX IF NOT EXISTS idx_orders_shipment_status ON orders(shipment_package_status);
CREATE INDEX IF NOT EXISTS idx_orders_order_date_timestamp ON orders(order_date_timestamp);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_trendyol_order_id ON orders(trendyol_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_cargo_tracking ON orders(cargo_tracking_number);
CREATE INDEX IF NOT EXISTS idx_orders_last_modified ON orders(last_modified_date);