/*
  # Trendyol Siparişler Tablosu - Tüm API Alanlarını Ekleme

  1. Değişiklikler
    - Trendyol API'den gelen tüm sipariş alanları ekleniyor
    - Temel Sipariş Bilgileri:
      - `shipmentPackageStatus` (text) - Kargo paket durumu
      - `orderDate` (bigint) - Sipariş tarihi (timestamp)
      - `tcIdentityNumber` (text) - TC kimlik numarası
      - `currencyCode` (text) - Para birimi kodu
      - `packageHistories` (jsonb) - Paket geçmişi
      - `shipmentAddress` (jsonb) - Teslimat adresi
      - `invoiceAddress` (jsonb) - Fatura adresi
      - `customerFirstName` (text) - Müşteri adı
      - `customerEmail` (text) - Müşteri e-postası
      - `customerId` (bigint) - Müşteri ID
      - `customerLastName` (text) - Müşteri soyadı
      - `id` (bigint) - Sipariş ID
      - `cargoTrackingNumber` (text) - Kargo takip numarası
      - `cargoTrackingLink` (text) - Kargo takip linki
      - `cargoSenderNumber` (text) - Kargo gönderen numarası
      - `cargoProviderName` (text) - Kargo firması adı
      - `lines` (jsonb) - Sipariş kalemleri
      - `totalDiscount` (numeric) - Toplam indirim
      - `totalTyDiscount` (numeric) - Toplam Trendyol indirimi
      - `taxNumber` (text) - Vergi numarası
      - `deliveryType` (text) - Teslimat tipi
      - `timeSlotId` (bigint) - Zaman aralığı ID
      - `estimatedDeliveryStartDate` (bigint) - Tahmini teslimat başlangıç tarihi
      - `estimatedDeliveryEndDate` (bigint) - Tahmini teslimat bitiş tarihi
      - `totalPrice` (numeric) - Toplam fiyat
      - `deliveryAddressType` (text) - Teslimat adresi tipi
      - `agreedDeliveryDate` (bigint) - Anlaşmalı teslimat tarihi
      - `fastDelivery` (boolean) - Hızlı teslimat
      - `originShipmentDate` (bigint) - Orijinal kargo tarihi
      - `lastModifiedDate` (bigint) - Son değişiklik tarihi
      - `commercial` (boolean) - Ticari sipariş
      - `fastDeliveryType` (text) - Hızlı teslimat tipi
      - `deliveredByService` (boolean) - Servis tarafından teslim
      - `agreedDeliveryDateExtendible` (boolean) - Teslimat tarihi uzatılabilir
      - `extendedAgreedDeliveryDate` (bigint) - Uzatılmış teslimat tarihi
      - `agreedDeliveryExtensionEndDate` (bigint) - Teslimat uzatma bitiş tarihi
      - `agreedDeliveryExtensionStartDate` (bigint) - Teslimat uzatma başlangıç tarihi
      - `warehouseId` (bigint) - Depo ID
      - `micro` (boolean) - Mikro sipariş
      - `giftBoxRequested` (boolean) - Hediye paketi istendi
    
  2. Önemli Notlar
    - JSON alanlar (shipmentAddress, invoiceAddress, lines, packageHistories) JSONB olarak saklanacak
    - Trendyol'dan gelen timestamp değerleri bigint olarak saklanacak (epoch time)
    - OrderNumber alanı zaten mevcut, değiştirilmeyecek
    - user_id ve seller_id alanları korunacak
    
  3. İndeksler
    - Sık sorgulanan alanlar için indeksler ekleniyor
*/

-- Temel sipariş bilgileri
DO $$
BEGIN
  -- shipmentPackageStatus
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'shipmentPackageStatus'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "shipmentPackageStatus" text;
  END IF;

  -- orderDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'orderDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "orderDate" bigint;
  END IF;

  -- tcIdentityNumber
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'tcIdentityNumber'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "tcIdentityNumber" text;
  END IF;

  -- currencyCode
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'currencyCode'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "currencyCode" text;
  END IF;

  -- packageHistories (JSONB)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'packageHistories'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "packageHistories" jsonb;
  END IF;

  -- shipmentAddress (JSONB)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'shipmentAddress'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "shipmentAddress" jsonb;
  END IF;

  -- invoiceAddress (JSONB)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'invoiceAddress'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "invoiceAddress" jsonb;
  END IF;

  -- customerFirstName
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'customerFirstName'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "customerFirstName" text;
  END IF;

  -- customerEmail
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'customerEmail'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "customerEmail" text;
  END IF;

  -- customerId
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'customerId'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "customerId" bigint;
  END IF;

  -- customerLastName
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'customerLastName'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "customerLastName" text;
  END IF;

  -- id (sipariş ID)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'trendyol_order_id'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN trendyol_order_id bigint;
  END IF;

  -- cargoTrackingNumber
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'cargoTrackingNumber'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "cargoTrackingNumber" text;
  END IF;

  -- cargoTrackingLink
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'cargoTrackingLink'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "cargoTrackingLink" text;
  END IF;

  -- cargoSenderNumber
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'cargoSenderNumber'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "cargoSenderNumber" text;
  END IF;

  -- cargoProviderName
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'cargoProviderName'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "cargoProviderName" text;
  END IF;

  -- lines (JSONB - sipariş kalemleri)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'lines'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN lines jsonb;
  END IF;

  -- totalDiscount
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'totalDiscount'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "totalDiscount" numeric DEFAULT 0;
  END IF;

  -- totalTyDiscount
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'totalTyDiscount'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "totalTyDiscount" numeric DEFAULT 0;
  END IF;

  -- taxNumber
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'taxNumber'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "taxNumber" text;
  END IF;

  -- deliveryType
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'deliveryType'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "deliveryType" text;
  END IF;

  -- timeSlotId
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'timeSlotId'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "timeSlotId" bigint;
  END IF;

  -- estimatedDeliveryStartDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'estimatedDeliveryStartDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "estimatedDeliveryStartDate" bigint;
  END IF;

  -- estimatedDeliveryEndDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'estimatedDeliveryEndDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "estimatedDeliveryEndDate" bigint;
  END IF;

  -- totalPrice
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'totalPrice'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "totalPrice" numeric DEFAULT 0;
  END IF;

  -- deliveryAddressType
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'deliveryAddressType'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "deliveryAddressType" text;
  END IF;

  -- agreedDeliveryDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'agreedDeliveryDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "agreedDeliveryDate" bigint;
  END IF;

  -- fastDelivery
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'fastDelivery'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "fastDelivery" boolean DEFAULT false;
  END IF;

  -- originShipmentDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'originShipmentDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "originShipmentDate" bigint;
  END IF;

  -- lastModifiedDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'lastModifiedDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "lastModifiedDate" bigint;
  END IF;

  -- commercial
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'commercial'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN commercial boolean DEFAULT false;
  END IF;

  -- fastDeliveryType
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'fastDeliveryType'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "fastDeliveryType" text;
  END IF;

  -- deliveredByService
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'deliveredByService'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "deliveredByService" boolean DEFAULT false;
  END IF;

  -- agreedDeliveryDateExtendible
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'agreedDeliveryDateExtendible'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "agreedDeliveryDateExtendible" boolean DEFAULT false;
  END IF;

  -- extendedAgreedDeliveryDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'extendedAgreedDeliveryDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "extendedAgreedDeliveryDate" bigint;
  END IF;

  -- agreedDeliveryExtensionEndDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'agreedDeliveryExtensionEndDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "agreedDeliveryExtensionEndDate" bigint;
  END IF;

  -- agreedDeliveryExtensionStartDate
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'agreedDeliveryExtensionStartDate'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "agreedDeliveryExtensionStartDate" bigint;
  END IF;

  -- warehouseId
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'warehouseId'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "warehouseId" bigint;
  END IF;

  -- micro
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'micro'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN micro boolean DEFAULT false;
  END IF;

  -- giftBoxRequested
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'giftBoxRequested'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN "giftBoxRequested" boolean DEFAULT false;
  END IF;
END $$;

-- Performans için indeksler ekle
CREATE INDEX IF NOT EXISTS idx_siparisler_shipment_status ON siparisler("shipmentPackageStatus");
CREATE INDEX IF NOT EXISTS idx_siparisler_order_date ON siparisler("orderDate");
CREATE INDEX IF NOT EXISTS idx_siparisler_customer_email ON siparisler("customerEmail");
CREATE INDEX IF NOT EXISTS idx_siparisler_trendyol_order_id ON siparisler(trendyol_order_id);
CREATE INDEX IF NOT EXISTS idx_siparisler_cargo_tracking ON siparisler("cargoTrackingNumber");
CREATE INDEX IF NOT EXISTS idx_siparisler_last_modified ON siparisler("lastModifiedDate");
