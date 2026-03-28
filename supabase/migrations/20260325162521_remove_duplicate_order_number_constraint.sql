/*
  # Remove duplicate unique constraint on order_number

  orders tablosunda iki ayri unique constraint vardi:
  - orders_pkey: (seller_id, order_number) - primary key olarak yeterli
  - orders_order_number_unique: (order_number) - gereksiz, cakisan

  sync-order-numbers fonksiyonu onConflict: 'seller_id,order_number' kullaniyor.
  Iki farkli unique constraint varken upsert beklenmedik bicimde cakisabiliyordu.
  Sadece primary key yeterli oldugu icin tekil constraint kaldiriliyor.
*/

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_order_number_unique;
