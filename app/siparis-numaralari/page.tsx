'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { RefreshCw, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface OrderNumber {
  id: string;
  order_number: string;
  synced_at: string;
  created_at: string;
}

export default function SiparisNumaralari() {
  const [orderNumbers, setOrderNumbers] = useState<OrderNumber[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const { user } = useAuth();

  const fetchOrderNumbers = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('order_numbers')
        .select('*')
        .eq('user_id', user.id)
        .order('synced_at', { ascending: false });

      if (error) {
        console.error('Error fetching order numbers:', error);
        toast.error('Sipariş numaraları yüklenemedi');
        return;
      }

      setOrderNumbers(data || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderNumbers();
  }, [user]);

  const handleSync = async () => {
    if (!user) {
      toast.error('Lütfen giriş yapın');
      return;
    }

    setIsSyncing(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast.error('Oturum bulunamadı');
        return;
      }

      const apiUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/sync-order-numbers`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id })
      });

      const result = await response.json();

      if (result.success) {
        toast.success(`${result.syncedCount} sipariş numarası senkronize edildi`);
        await fetchOrderNumbers();
      } else {
        toast.error(result.error || 'Senkronizasyon başarısız');
      }
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('Bir hata oluştu');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Sipariş Numaraları</h1>
            <p className="text-gray-600">Trendyol sipariş numaralarınızı görüntüleyin</p>
          </div>
          <Button
            onClick={handleSync}
            disabled={isSyncing}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Güncelleniyor...' : 'Verileri Güncelle'}
          </Button>
        </div>

        <Card className="overflow-hidden rounded-xl shadow-md bg-white">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-cyan-50">
            <div className="flex items-center gap-3">
              <Package className="w-6 h-6 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Sipariş Listesi</h2>
                <p className="text-sm text-gray-600">Toplam {orderNumbers.length} sipariş</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Yükleniyor...</p>
              </div>
            ) : orderNumbers.length === 0 ? (
              <div className="p-12 text-center">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-2">Henüz sipariş bulunamadı</p>
                <p className="text-gray-400 text-sm mb-4">Verileri senkronize etmek için yukarıdaki butona tıklayın</p>
                <Button
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                  Verileri Senkronize Et
                </Button>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sipariş Numarası</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Senkronize Tarihi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orderNumbers.map((order, index) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-blue-500" />
                          <span className="text-sm font-semibold text-gray-900">{order.order_number}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(order.synced_at).toLocaleString('tr-TR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
