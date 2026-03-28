import { NextApiRequest, NextApiResponse } from 'next';
import https from 'https';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { sellerId, apiKey, apiSecret } = req.body;

    if (!sellerId || !apiKey || !apiSecret) {
      return res.status(400).json({ error: 'Missing required credentials' });
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 10);

    const startDateTimestamp = startDate.getTime();
    const endDateTimestamp = endDate.getTime();

    const credentials = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');

    const params = new URLSearchParams({
      orderByField: 'PackageLastModifiedDate',
      orderByDirection: 'DESC',
      size: '200',
      page: '0',
      startDate: startDateTimestamp.toString(),
      endDate: endDateTimestamp.toString()
    });

    const url = new URL(`https://api.trendyol.com/sapigw/suppliers/${sellerId}/orders?${params.toString()}`);

    console.log('TEST API Request:', url.toString());

    const data = await new Promise<any>((resolve, reject) => {
      const options = {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json;charset=UTF-8',
          'User-Agent': 'Melontik-Dashboard/1.0'
        }
      };

      const request = https.request(options, (response) => {
        let responseData = '';

        response.on('data', (chunk) => {
          responseData += chunk;
        });

        response.on('end', () => {
          console.log('TEST Response status:', response.statusCode);
          console.log('TEST Response headers:', response.headers);
          console.log('TEST Response data:', responseData.substring(0, 500));

          if (response.statusCode !== 200) {
            reject(new Error(`API returned status ${response.statusCode}: ${responseData}`));
            return;
          }

          try {
            const parsedData = JSON.parse(responseData);
            resolve(parsedData);
          } catch (parseError) {
            reject(new Error(`Failed to parse JSON: ${responseData.substring(0, 200)}`));
          }
        });
      });

      request.on('error', (error) => {
        console.error('TEST Request error:', error);
        reject(error);
      });

      request.end();
    });

    return res.status(200).json(data);

  } catch (error) {
    console.error('TEST API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
  }
}
