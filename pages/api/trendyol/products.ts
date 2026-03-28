import { NextApiRequest, NextApiResponse } from 'next';
import https from 'https';
import zlib from 'zlib';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { sellerId, apiKey, apiSecret, page = 0, size = 50 } = req.body;

    if (!sellerId || !apiKey || !apiSecret) {
      return res.status(400).json({ error: 'Missing required credentials' });
    }

    const credentials = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');

    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString()
    });

    const url = new URL(`https://api.trendyol.com/sapigw/suppliers/${sellerId}/products?${params.toString()}`);

    console.log('Products API Request:', url.toString());

    const data = await new Promise<any>((resolve, reject) => {
      const options = {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: 'GET',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json;charset=UTF-8',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Sec-Fetch-Dest': 'empty',
          'Sec-Fetch-Mode': 'cors',
          'Sec-Fetch-Site': 'same-origin'
        }
      };

      const request = https.request(options, (response) => {
        const chunks: Buffer[] = [];
        let stream: NodeJS.ReadableStream = response;

        if (response.headers['content-encoding'] === 'gzip') {
          stream = response.pipe(zlib.createGunzip());
        } else if (response.headers['content-encoding'] === 'deflate') {
          stream = response.pipe(zlib.createInflate());
        } else if (response.headers['content-encoding'] === 'br') {
          stream = response.pipe(zlib.createBrotliDecompress());
        }

        stream.on('data', (chunk) => {
          chunks.push(Buffer.from(chunk));
        });

        stream.on('end', () => {
          const responseData = Buffer.concat(chunks).toString('utf-8');
          console.log('Response status:', response.statusCode);
          console.log('Response headers:', response.headers);
          console.log('Response preview:', responseData.substring(0, 500));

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

        stream.on('error', (error) => {
          console.error('Stream error:', error);
          reject(error);
        });
      });

      request.on('error', (error) => {
        console.error('Request error:', error);
        reject(error);
      });

      request.end();
    });

    const products = data?.content?.map((product: any) => ({
      stockCode: product.stockCode || product.variants?.[0]?.stockCode || 'N/A',
      title: product.title,
    })) || [];

    return res.status(200).json({
      products,
      totalElements: data?.totalElements || 0,
    });

  } catch (error) {
    console.error('Products API Error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
  }
}
