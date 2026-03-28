/*
  # Add Order Details Columns to Orders Table

  ## Overview
  Adds additional columns to store order details from Trendyol API.
  This migration safely adds new columns without modifying existing data.

  ## Changes to `orders` Table
  1. Add `order_date` (timestamptz) - Order creation date from Trendyol
  2. Add `total_price` (numeric(10,2)) - Total order price with 2 decimal precision
  3. Add `customer_name` (text) - Customer's full name
  4. Add `city` (text) - Customer's city
  5. Add `status` (text) - Order status from Trendyol
  6. Add `raw_json` (jsonb) - Complete order object for reference and debugging

  ## Important Notes
  - Uses IF NOT EXISTS checks to prevent errors on re-run
  - All new columns are nullable to support existing records
  - Indexes added for frequently queried columns (order_date, status)
  - RLS policies from previous migration remain active and unchanged
*/

-- Add order_date column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'order_date'
  ) THEN
    ALTER TABLE orders ADD COLUMN order_date timestamptz;
  END IF;
END $$;

-- Add total_price column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'total_price'
  ) THEN
    ALTER TABLE orders ADD COLUMN total_price numeric(10,2);
  END IF;
END $$;

-- Add customer_name column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_name'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_name text;
  END IF;
END $$;

-- Add city column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'city'
  ) THEN
    ALTER TABLE orders ADD COLUMN city text;
  END IF;
END $$;

-- Add status column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'status'
  ) THEN
    ALTER TABLE orders ADD COLUMN status text;
  END IF;
END $$;

-- Add raw_json column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'raw_json'
  ) THEN
    ALTER TABLE orders ADD COLUMN raw_json jsonb;
  END IF;
END $$;

-- Create index for faster queries on order_date
CREATE INDEX IF NOT EXISTS idx_orders_order_date ON orders(order_date DESC);

-- Create index for faster queries on status
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);