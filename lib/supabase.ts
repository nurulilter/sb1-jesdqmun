import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface TrendyolCredentials {
  id?: string;
  user_id?: string;
  seller_id: string;
  api_key: string;
  api_secret: string;
  created_at?: string;
  updated_at?: string;
}
