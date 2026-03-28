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

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 14);

    const startDateTimestamp = startDate.getTime();
    const endDateTimestamp = endDate.getTime();

    const authString = `${credentials.api_key}:${credentials.api_secret}`;
    const encodedCredentials = Buffer.from(authString).toString('base64');

    const testResults = [];

    const transactionTypes = ['Sale', 'Return'];

    for (const transactionType of transactionTypes) {
      const params = new URLSearchParams({
        transactionType: transactionType,
        startDate: startDateTimestamp.toString(),
        endDate: endDateTimestamp.toString(),
        page: '0',
        size: '500'
      });

      const apiUrl = `https://apigw.trendyol.com/integration/finance/che/sellers/${credentials.seller_id}/settlements?${params.toString()}`;

      try {
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Basic ${encodedCredentials}`,
            'Content-Type': 'application/json',
            'User-Agent': 'TrendyolIntegration/1.0',
          },
        });

        const responseText = await response.text();
        let responseData;

        try {
          responseData = JSON.parse(responseText);
        } catch {
          responseData = responseText;
        }

        testResults.push({
          transactionType,
          success: response.ok,
          statusCode: response.status,
          statusText: response.statusText,
          apiUrl,
          headers: {
            'Content-Type': response.headers.get('content-type'),
          },
          dataReceived: response.ok,
          recordCount: response.ok && responseData?.content ? responseData.content.length : 0,
          totalElements: response.ok && responseData?.totalElements ? responseData.totalElements : 0,
          response: response.ok ? responseData : { error: responseData }
        });

      } catch (error) {
        testResults.push({
          transactionType,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          apiUrl
        });
      }
    }

    return res.status(200).json({
      success: true,
      testDate: new Date().toISOString(),
      dateRange: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        daysSpan: 14
      },
      sellerId: credentials.seller_id,
      results: testResults,
      summary: {
        totalTests: testResults.length,
        successfulTests: testResults.filter(r => r.success).length,
        failedTests: testResults.filter(r => !r.success).length
      }
    });

  } catch (error) {
    console.error('Test Settlements API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
