/*
  # Create Orders Table with Multi-Tenant Security

  ## Overview
  Creates a secure orders table where each seller can only access their own orders.
  Uses seller_id (auth.uid) for tenant isolation with Row Level Security.

  ## New Tables
  1. `orders`
     - `seller_id` (uuid, NOT NULL) - References auth.users, identifies the seller/owner
     - `order_number` (text, NOT NULL) - Order number from Trendyol
     - `created_at` (timestamptz) - Record creation timestamp
     - Composite Primary Key: (seller_id, order_number)
     - Unique Constraint: Each seller can have unique order numbers

  ## Security
  1. Enable Row Level Security (RLS) on orders table
  2. CREATE POLICY for SELECT - Users can only view their own orders
  3. CREATE POLICY for INSERT - Users can only insert orders with their own seller_id
  4. CREATE POLICY for UPDATE - Users can only update their own orders
  5. CREATE POLICY for DELETE - Users can only delete their own orders

  ## Important Notes
  - Multi-tenant security: seller_id isolates data between different sellers
  - Composite primary key prevents duplicate orders per seller
  - Different sellers can have same order_number without conflicts
  - All RLS policies check: auth.uid() = seller_id
*/

-- Create orders table with composite primary key
CREATE TABLE IF NOT EXISTS orders (
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_number text NOT NULL,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (seller_id, order_number)
);

-- Enable Row Level Security
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- RLS Policy: SELECT - Users can only view their own orders
CREATE POLICY "Users can view own orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = seller_id);

-- RLS Policy: INSERT - Users can only insert orders with their own seller_id
CREATE POLICY "Users can insert own orders"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = seller_id);

-- RLS Policy: UPDATE - Users can only update their own orders
CREATE POLICY "Users can update own orders"
  ON orders
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

-- RLS Policy: DELETE - Users can only delete their own orders
CREATE POLICY "Users can delete own orders"
  ON orders
  FOR DELETE
  TO authenticated
  USING (auth.uid() = seller_id);

-- Create index for faster queries on seller_id
CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON orders(seller_id);

-- Create index for faster queries on created_at
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);