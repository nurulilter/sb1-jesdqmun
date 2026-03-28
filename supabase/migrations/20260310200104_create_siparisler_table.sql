/*
  # Siparişler Tablosu Oluşturma

  1. Yeni Tablolar
    - `siparisler`
      - `id` (uuid, primary key) - Otomatik oluşturulan benzersiz ID
      - `siparisler_tarihi` (timestamptz) - Siparişlerin tarihi
      - `siparis_numarasi` (text) - Sipariş numarası
      - `created_at` (timestamptz) - Kayıt oluşturma zamanı
      - `updated_at` (timestamptz) - Kayıt güncelleme zamanı

  2. Güvenlik
    - `siparisler` tablosu için RLS etkinleştirildi
    - Kimlik doğrulamalı kullanıcılar tüm siparişleri görüntüleyebilir
    - Kimlik doğrulamalı kullanıcılar sipariş ekleyebilir
    - Kimlik doğrulamalı kullanıcılar sipariş güncelleyebilir
    - Kimlik doğrulamalı kullanıcılar sipariş silebilir
*/

CREATE TABLE IF NOT EXISTS siparisler (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  siparisler_tarihi timestamptz NOT NULL,
  siparis_numarasi text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE siparisler ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all orders"
  ON siparisler
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert orders"
  ON siparisler
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update orders"
  ON siparisler
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete orders"
  ON siparisler
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_siparisler_tarihi ON siparisler(siparisler_tarihi);
CREATE INDEX IF NOT EXISTS idx_siparis_numarasi ON siparisler(siparis_numarasi);