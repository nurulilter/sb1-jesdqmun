/*
  # Backfill orders table from raw_json

  Mevcut orders tablosundaki NULL sutunlari raw_json icindeki verilerle doldurmak icin.
  
  1. Guncellenen Sutunlar
    - customer_first_name, customer_last_name, customer_email, customer_id
    - shipment_address, invoice_address
    - cargo_provider_name, cargo_tracking_number, cargo_tracking_link, cargo_sender_number
    - shipment_package_status, order_date_timestamp, last_modified_date
    - total_price, total_discount, currency_code
    - lines, package_histories, trendyol_order_id
    - delivery_type, fast_delivery
    - estimated_delivery_start_date, estimated_delivery_end_date
    - status, city
  
  2. Notlar
    - Sadece raw_json dolu olan kayitlar guncelleniyor
    - Mevcut dolu deger varsa ustune yazilmiyor degil, raw_json'dan alinip yaziliyor
    - Bu islem veri kaybina yol acmaz
*/

UPDATE public.orders
SET
  shipment_package_status   = COALESCE(shipment_package_status,   raw_json->>'shipmentPackageStatus'),
  order_date_timestamp      = COALESCE(order_date_timestamp,       (raw_json->>'orderDate')::bigint),
  last_modified_date        = COALESCE(last_modified_date,         (raw_json->>'lastModifiedDate')::bigint),
  customer_first_name       = COALESCE(customer_first_name,        raw_json->>'customerFirstName'),
  customer_last_name        = COALESCE(customer_last_name,         raw_json->>'customerLastName'),
  customer_name             = COALESCE(customer_name,              TRIM(CONCAT(raw_json->>'customerFirstName', ' ', raw_json->>'customerLastName'))),
  customer_email            = COALESCE(customer_email,             raw_json->>'customerEmail'),
  customer_id               = COALESCE(customer_id,                (raw_json->>'customerId')::bigint),
  shipment_address          = COALESCE(shipment_address,           raw_json->'shipmentAddress'),
  invoice_address           = COALESCE(invoice_address,            raw_json->'invoiceAddress'),
  city                      = COALESCE(city,                       raw_json->'shipmentAddress'->>'city'),
  cargo_provider_name       = COALESCE(cargo_provider_name,        raw_json->>'cargoProviderName'),
  cargo_tracking_number     = COALESCE(cargo_tracking_number,      raw_json->>'cargoTrackingNumber'),
  cargo_tracking_link       = COALESCE(cargo_tracking_link,        raw_json->>'cargoTrackingLink'),
  cargo_sender_number       = COALESCE(cargo_sender_number,        raw_json->>'cargoSenderNumber'),
  total_price               = COALESCE(total_price,                (raw_json->>'totalPrice')::numeric),
  total_discount            = COALESCE(total_discount,             (raw_json->>'totalDiscount')::numeric),
  currency_code             = COALESCE(currency_code,              COALESCE(raw_json->>'currencyCode', 'TRY')),
  lines                     = COALESCE(lines,                      raw_json->'lines'),
  package_histories         = COALESCE(package_histories,          raw_json->'packageHistories'),
  trendyol_order_id         = COALESCE(trendyol_order_id,          (raw_json->>'id')::bigint),
  delivery_type             = COALESCE(delivery_type,              raw_json->>'deliveryType'),
  fast_delivery             = COALESCE(fast_delivery,              (raw_json->>'fastDelivery')::boolean),
  estimated_delivery_start_date = COALESCE(estimated_delivery_start_date, (raw_json->>'estimatedDeliveryStartDate')::bigint),
  estimated_delivery_end_date   = COALESCE(estimated_delivery_end_date,   (raw_json->>'estimatedDeliveryEndDate')::bigint),
  status                    = COALESCE(status,                     COALESCE(raw_json->>'shipmentPackageStatus', raw_json->>'status')),
  order_date                = CASE
                                WHEN order_date IS NULL AND raw_json->>'orderDate' IS NOT NULL
                                THEN to_timestamp((raw_json->>'orderDate')::bigint / 1000)
                                ELSE order_date
                              END
WHERE raw_json IS NOT NULL;
