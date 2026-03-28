/*
  # Add user_id to siparisler table and fix RLS policies

  1. Changes to Tables
    - Add `user_id` column to `siparisler` table
      - Type: uuid (references auth.users)
      - NOT NULL constraint
      - Foreign key to auth.users.id
      - Cascading delete when user is deleted

  2. Security Changes
    - Drop existing permissive policies on `siparisler` table that allow all authenticated users
    - Create new restrictive policies that only allow users to access their own data:
      - SELECT: Users can only view their own orders
      - INSERT: Users can only insert orders with their own user_id
      - UPDATE: Users can only update their own orders
      - DELETE: Users can only delete their own orders

  3. Important Notes
    - The `trendyol_credentials` table already has proper user_id and RLS policies
    - RLS remains enabled on both tables
    - Edge Functions use service_role and bypass RLS automatically
*/

-- Add user_id column to siparisler table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'siparisler' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE siparisler ADD COLUMN user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE;
    CREATE INDEX IF NOT EXISTS idx_siparisler_user_id ON siparisler(user_id);
  END IF;
END $$;

-- Drop old permissive policies on siparisler
DROP POLICY IF EXISTS "Authenticated users can view all orders" ON siparisler;
DROP POLICY IF EXISTS "Authenticated users can insert orders" ON siparisler;
DROP POLICY IF EXISTS "Authenticated users can update orders" ON siparisler;
DROP POLICY IF EXISTS "Authenticated users can delete orders" ON siparisler;

-- Create new restrictive policies for siparisler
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