'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader as Loader2 } from 'lucide-react';

export default function DebugDataPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiUrl, setApiUrl] = useState<string | null>(null);
  const [rawData, setRawData] = useState<any>(null);

  const fetchDebugData = async () => {
    setLoading(true);
    setError(null);
    setRawData(null);
    setApiUrl(null);

    try {
      const response = await fetch('/api/trendyol/debug-orders', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch data');
      }

      setApiUrl(result.apiUrl);
      setRawData(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <Card>
        <CardHeader>
          <CardTitle>Debug Data - Trendyol Raw API Response</CardTitle>
          <CardDescription>
            Fetch the last 5 orders from Trendyol API and view the complete raw JSON response
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={fetchDebugData}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Fetch Last 5 Orders
          </Button>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {apiUrl && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">API Endpoint:</h3>
              <div className="bg-muted p-3 rounded-md">
                <code className="text-xs break-all">{apiUrl}</code>
              </div>
            </div>
          )}

          {rawData && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Raw JSON Response:</h3>
              <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[600px]">
                <pre className="text-xs text-slate-50">
                  {JSON.stringify(rawData, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
