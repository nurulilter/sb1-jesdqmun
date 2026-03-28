/*
  # Create Trendyol API Credentials Table

  1. New Tables
    - `trendyol_credentials`
      - `id` (uuid, primary key)
      - `user_id` (uuid, reference to auth.users)
      - `seller_id` (text) - Trendyol Seller ID
      - `api_key` (text) - Trendyol API Key
      - `api_secret` (text) - Trendyol API Secret (encrypted)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `trendyol_credentials` table
    - Add policy for authenticated users to read their own credentials
    - Add policy for authenticated users to insert their own credentials
    - Add policy for authenticated users to update their own credentials
    - Add policy for authenticated users to delete their own credentials

  3. Notes
    - Each user can only access their own API credentials
    - API secrets should be handled securely in the application layer
*/

CREATE TABLE IF NOT EXISTS trendyol_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id text NOT NULL,
  api_key text NOT NULL,
  api_secret text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE trendyol_credentials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own credentials"
  ON trendyol_credentials
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own credentials"
  ON trendyol_credentials
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own credentials"
  ON trendyol_credentials
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own credentials"
  ON trendyol_credentials
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
