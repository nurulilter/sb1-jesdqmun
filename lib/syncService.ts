import { supabase } from './supabase';

export interface OrderSyncResult {
  success: boolean;
  message: string;
  logs?: any[];
  syncedCount?: number;
  errorType?: string;
  details?: any;
}

export class TrendyolSyncService {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;

  async syncOrders(userId: string, onSuccess?: () => Promise<void>): Promise<OrderSyncResult> {
    if (this.isRunning) {
      return {
        success: false,
        message: 'Sync already in progress'
      };
    }

    this.isRunning = true;

    try {
      return this.performSync(userId, onSuccess);
    } catch (error) {
      console.error('Sync error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error'
      };
    } finally {
      this.isRunning = false;
    }
  }

  private async performSync(userId: string, onSuccess?: () => Promise<void>): Promise<OrderSyncResult> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase configuration');
    }

    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.access_token) {
      throw new Error('No active session found');
    }

    const apiUrl = `${supabaseUrl}/functions/v1/sync-order-numbers`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
        'apikey': supabaseAnonKey
      },
      body: JSON.stringify({ userId })
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { message: errorText };
      }

      console.error('Sync API Error:', {
        status: response.status,
        statusText: response.statusText,
        errorData
      });

      return {
        success: false,
        message: errorData.error || errorData.message || `API error: ${response.status}`,
        errorType: errorData.errorType,
        details: errorData.details,
        logs: errorData.logs || []
      };
    }

    const data = await response.json();

    if (!data.success && data.error) {
      console.error('Sync Error Response:', data);
      return {
        success: false,
        message: data.error || data.message,
        errorType: data.errorType,
        details: data.details,
        logs: data.logs || []
      };
    }

    if (onSuccess) {
      await onSuccess();
    }

    return {
      success: true,
      message: data.message || 'Orders synced successfully',
      syncedCount: data.syncedCount,
      logs: data.logs || []
    };
  }

  startAutoSync(userId: string, intervalMinutes: number = 30, onSuccess?: () => Promise<void>): void {
    if (this.intervalId) {
      console.log('Auto-sync already running');
      return;
    }

    console.log(`Starting auto-sync every ${intervalMinutes} minutes`);

    this.syncOrders(userId, onSuccess);

    this.intervalId = setInterval(() => {
      console.log('Running scheduled sync...');
      this.syncOrders(userId, onSuccess);
    }, intervalMinutes * 60 * 1000);
  }

  stopAutoSync(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('Auto-sync stopped');
    }
  }

  isAutoSyncRunning(): boolean {
    return this.intervalId !== null;
  }
}

export const syncService = new TrendyolSyncService();
