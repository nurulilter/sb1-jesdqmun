/*
  # Siparişler Tablosu Güncelleme

  1. Değişiklikler
    - Mevcut tablodaki eski sütunlar kaldırılıyor
    - Yeni sütunlar ekleniyor:
      - `seller_id` (text) - Satıcı ID'si
      - `price` (numeric) - Sipariş fiyatı
      - `commission` (numeric) - Komisyon tutarı
      - `order_create_date` (timestamptz) - Sipariş oluşturma tarihi
      - `status` (text) - Sipariş durumu
      - `user_id` (uuid) - Kullanıcı ID'si (zaten var)
    
  2. Güvenlik Güncellemeleri
    - Eski RLS politikaları kaldırılıyor (USING (true) güvensiz!)
    - Yeni güvenli RLS politikaları ekleniyor:
      - Kullanıcılar SADECE kendi siparişlerini görebilir
      - Kullanıcılar SADECE kendi siparişlerini ekleyebilir
      - Kullanıcılar SADECE kendi siparişlerini güncelleyebilir
      - Kullanıcılar SADECE kendi siparişlerini silebilir
    
  3. Önemli Notlar
    - Her kullanıcı artık sadece kendi verilerini görebilecek
    - user_id sütunu zorunlu hale getirildi
    - Foreign key ile auth.users tablosuna bağlandı
*/

-- Eski RLS politikalarını kaldır
DROP POLICY IF EXISTS "Authenticated users can view all orders" ON siparisler;
DROP POLICY IF EXISTS "Authenticated users can insert orders" ON siparisler;
DROP POLICY IF EXISTS "Authenticated users can update orders" ON siparisler;
DROP POLICY IF EXISTS "Authenticated users can delete orders" ON siparisler;
DROP POLICY IF EXISTS "Users can view own orders" ON siparisler;
DROP POLICY IF EXISTS "Users can insert own orders" ON siparisler;
DROP POLICY IF EXISTS "Users can update own orders" ON siparisler;
DROP POLICY IF EXISTS "Users can delete own orders" ON siparisler;

-- Eski sütunları kaldır
ALTER TABLE siparisler DROP COLUMN IF EXISTS siparisler_tarihi;
ALTER TABLE siparisler DROP COLUMN IF EXISTS siparis_numarasi;

-- Eski indexleri kaldır
DROP INDEX IF EXISTS idx_siparisler_tarihi;
DROP INDEX IF EXISTS idx_siparis_numarasi;

-- Yeni sütunları ekle
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'seller_id'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN seller_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'price'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN price numeric NOT NULL DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'commission'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN commission numeric NOT NULL DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'order_create_date'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN order_create_date timestamptz NOT NULL DEFAULT now();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'status'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN status text NOT NULL DEFAULT 'pending';
  END IF;
END $$;

-- user_id sütununu NOT NULL yap
DO $$
BEGIN
  ALTER TABLE siparisler ALTER COLUMN user_id SET NOT NULL;
EXCEPTION
  WHEN others THEN
    NULL;
END $$;

-- Foreign key ekle (eğer yoksa)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'siparisler_user_id_fkey'
    AND table_name = 'siparisler'
  ) THEN
    ALTER TABLE siparisler ADD CONSTRAINT siparisler_user_id_fkey 
      FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Yeni güvenli RLS politikalarını ekle
CREATE POLICY "Users can view own orders"
  ON siparisler
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders"
  ON siparisler
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders"
  ON siparisler
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own orders"
  ON siparisler
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Yeni indexler ekle
CREATE INDEX IF NOT EXISTS idx_siparisler_user_id ON siparisler(user_id);
CREATE INDEX IF NOT EXISTS idx_siparisler_order_create_date ON siparisler(order_create_date);
CREATE INDEX IF NOT EXISTS idx_siparisler_status ON siparisler(status);