import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing authorization token' });
    }

    const token = authHeader.substring(7);
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { data: credentials, error: credsError } = await supabase
      .from('trendyol_credentials')
      .select('seller_id, api_key, api_secret')
      .eq('user_id', user.id)
      .single();

    if (credsError || !credentials) {
      return res.status(404).json({
        error: 'Trendyol credentials not found',
        details: 'Please add your Trendyol API credentials in settings'
      });
    }

    const authString = `${credentials.api_key}:${credentials.api_secret}`;
    const encodedCredentials = Buffer.from(authString).toString('base64');

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 14);

    const startDateTimestamp = startDate.getTime();
    const endDateTimestamp = endDate.getTime();

    const transactionType = req.query.transactionType as string || 'Stoppage';

    const params = new URLSearchParams({
      startDate: startDateTimestamp.toString(),
      endDate: endDateTimestamp.toString(),
      page: '0',
      size: '500',
      transactionType: transactionType
    });

    const apiUrl = `https://apigw.trendyol.com/integration/finance/che/sellers/${credentials.seller_id}/otherfinancials?${params.toString()}`;

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${encodedCredentials}`,
        'Content-Type': 'application/json',
        'User-Agent': 'TrendyolIntegration/1.0',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({
        error: 'Trendyol Other Financials API request failed',
        details: errorText,
        statusCode: response.status,
        apiUrl
      });
    }

    const data = await response.json();

    return res.status(200).json({
      apiUrl,
      data,
      recordCount: Array.isArray(data) ? data.length : (data.content ? data.content.length : 0)
    });

  } catch (error) {
    console.error('Debug Other Financials API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
