/*
  # Create order_numbers table for simple order tracking

  ## Overview
  This migration creates a simplified table to store only Trendyol order numbers.
  This approach is much simpler and faster than storing full order details.

  ## New Tables
    - `order_numbers`
      - `id` (uuid, primary key) - Unique identifier
      - `user_id` (uuid, foreign key to auth.users) - Owner of the order
      - `order_number` (text, not null) - Trendyol order number
      - `synced_at` (timestamptz) - When the order was synced
      - `created_at` (timestamptz) - Record creation timestamp

  ## Security
    - Enable RLS on `order_numbers` table
    - Users can only view their own order numbers
    - Users can insert their own order numbers
    - Users can delete their own order numbers

  ## Indexes
    - Unique index on (user_id, order_number) to prevent duplicates
    - Index on synced_at for efficient queries
*/

-- Create order_numbers table
CREATE TABLE IF NOT EXISTS order_numbers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_number text NOT NULL,
  synced_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create unique index to prevent duplicate orders per user
CREATE UNIQUE INDEX IF NOT EXISTS order_numbers_user_order_unique 
  ON order_numbers(user_id, order_number);

-- Create index on synced_at for efficient queries
CREATE INDEX IF NOT EXISTS order_numbers_synced_at_idx 
  ON order_numbers(synced_at DESC);

-- Enable RLS
ALTER TABLE order_numbers ENABLE ROW LEVEL SECURITY;

-- Users can view their own order numbers
CREATE POLICY "Users can view own order numbers"
  ON order_numbers
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own order numbers
CREATE POLICY "Users can insert own order numbers"
  ON order_numbers
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own order numbers
CREATE POLICY "Users can delete own order numbers"
  ON order_numbers
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);