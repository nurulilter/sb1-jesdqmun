/*
  # Create test_orders table

  Simple test table with only order_number and created_at columns.
  Used for verifying Trendyol API connectivity and order number retrieval.

  1. New Tables
    - `test_orders`
      - `order_number` (text, primary key)
      - `created_at` (timestamptz, default now())

  2. Security
    - Enable RLS
    - Authenticated users can read/insert their own data (no user scoping for test purposes - service role only)
*/

CREATE TABLE IF NOT EXISTS test_orders (
  order_number text PRIMARY KEY,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE test_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read test_orders"
  ON test_orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert test_orders"
  ON test_orders FOR INSERT
  TO authenticated
  WITH CHECK (true);
