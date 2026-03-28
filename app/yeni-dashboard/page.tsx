'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Calendar as CalendarIcon, ChevronDown, RefreshCw, FlaskConical } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { SyncDebugPanel, SyncDebugData } from '@/components/sync-debug-panel';

interface KPICardProps {
  title: string;
  dateRange: string;
  headerColor: string;
  sales: string;
  salesChange?: string;
  orders: string;
  units: string;
  refunds: string;
  adCost: string;
  estimatedRevenue: string;
  grossProfit: string;
  grossProfitChange?: string;
  netProfit: string;
  netProfitChange?: string;
  showCalendar?: boolean;
}

function KPICard({
  title,
  dateRange,
  headerColor,
  sales,
  salesChange,
  orders,
  units,
  refunds,
  adCost,
  estimatedRevenue,
  grossProfit,
  grossProfitChange,
  netProfit,
  netProfitChange,
  showCalendar,
  popoverContent,
}: KPICardProps & { popoverContent?: React.ReactNode }) {
  return (
    <Card className="overflow-hidden rounded-xl shadow-md hover:shadow-[0_12px_30px_rgba(0,0,0,0.15)] hover:-translate-y-1.5 hover:scale-[1.01] transition-all duration-200 ease-in-out bg-white will-change-transform">
      <div className={`${headerColor} text-white p-5`}>
        <h3 className="text-xl font-semibold mb-1">{title}</h3>
        <div className="flex items-center gap-2">
          {showCalendar && popoverContent ? (
            <Popover>
              <PopoverTrigger asChild>
                <button className="flex items-center gap-2 text-sm opacity-90 hover:opacity-100 transition-opacity">
                  <span>{dateRange}</span>
                  <CalendarIcon className="w-4 h-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start" side="bottom">
                {popoverContent}
              </PopoverContent>
            </Popover>
          ) : (
            <>
              <p className="text-sm opacity-90">{dateRange}</p>
              {showCalendar && <CalendarIcon className="w-4 h-4" />}
            </>
          )}
        </div>
      </div>
      <div className="p-6 space-y-4 bg-gradient-to-b from-white to-gray-50/30">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-gray-600">Satışlar</p>
            {salesChange && (
              <span className={`text-xs font-semibold ${salesChange.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>
                {salesChange}
              </span>
            )}
          </div>
          <p className="text-3xl font-bold text-gray-900">{sales}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500">Siparişler / Birimler</p>
            <p className="text-lg font-semibold text-gray-800">{orders} / {units}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">İadeler</p>
            <p className="text-lg font-semibold text-blue-600">{refunds}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500">Toplam Maliyet</p>
            <p className="text-sm font-semibold text-gray-800">{adCost}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Tahmini Hakediş</p>
            <p className="text-sm font-semibold text-gray-800">{estimatedRevenue}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-200">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">Brüt kâr</p>
              {grossProfitChange && (
                <span className={`text-xs font-semibold ${grossProfitChange.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>
                  {grossProfitChange}
                </span>
              )}
            </div>
            <p className="text-base font-bold text-gray-900">{grossProfit}</p>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">Net kâr</p>
              {netProfitChange && (
                <span className={`text-xs font-semibold ${netProfitChange.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>
                  {netProfitChange}
                </span>
              )}
            </div>
            <p className="text-base font-bold text-gray-900">{netProfit}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

function PlatformSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('all');

  const platforms = [
    { id: 'all', name: 'Tüm Platformlar', icon: null },
    {
      id: 'trendyol',
      name: 'Trendyol',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18.5c-3.86-.94-6.5-4.58-6.5-8.5V8.3l6.5-3.25 6.5 3.25V12c0 3.92-2.64 7.56-6.5 8.5z" />
        </svg>
      ),
    },
    {
      id: 'hepsiburada',
      name: 'Hepsiburada',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
        </svg>
      ),
    },
  ];

  const selected = platforms.find((p) => p.id === selectedPlatform) || platforms[0];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2.5 bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200 min-w-[200px]"
      >
        <div className="flex items-center gap-2 flex-1">
          {selected.icon && (
            <span className={`${selected.id === 'trendyol' ? 'text-orange-500' : 'text-blue-600'}`}>
              {selected.icon}
            </span>
          )}
          <span className="text-sm font-medium text-gray-700">{selected.name}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
            {platforms.map((platform) => (
              <button
                key={platform.id}
                onClick={() => { setSelectedPlatform(platform.id); setIsOpen(false); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 transition-colors duration-150"
              >
                {platform.icon && (
                  <span className={`${platform.id === 'trendyol' ? 'text-orange-500' : 'text-blue-600'}`}>
                    {platform.icon}
                  </span>
                )}
                <span className="text-sm font-medium text-gray-700">{platform.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function YeniDashboard() {
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const { user } = useAuth();
  const [debugData, setDebugData] = useState<SyncDebugData>({ logs: [] });

  const handleSyncOrders = async () => {
    if (!user) {
      toast.error('Lütfen giriş yapın');
      return;
    }

    setIsSyncing(true);
    setDebugData({
      lastSyncAttempt: new Date().toISOString(),
      status: 'in_progress',
      logs: [{ timestamp: new Date().toISOString(), step: 'Başlangıç', status: 'info', message: 'Senkronizasyon başlatılıyor...' }],
    });

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setDebugData({
          lastSyncAttempt: new Date().toISOString(),
          status: 'error',
          logs: [{ timestamp: new Date().toISOString(), step: 'Oturum', status: 'error', message: 'Oturum bulunamadı' }],
          error: { type: 'SESSION_NOT_FOUND', message: 'Kullanıcı oturumu bulunamadı. Lütfen tekrar giriş yapın.' },
        });
        toast.error('Oturum bulunamadı');
        return;
      }

      const headers = {
        'Authorization': `Bearer ${session.access_token}`,
        'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        'Content-Type': 'application/json',
      };
      const body = JSON.stringify({ userId: user.id });
      const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

      // ── ADIM 1: sync-orders ──────────────────────────────────────────
      setDebugData((prev) => ({
        ...prev,
        logs: [...(prev.logs || []), {
          timestamp: new Date().toISOString(),
          step: 'Adım 1/2',
          status: 'info',
          message: 'Siparişler senkronize ediliyor...',
        }],
      }));

      const response1 = await fetch(`${baseUrl}/functions/v1/sync-orders`, { method: 'POST', headers, body });
      const result1 = await response1.json();

      if (!response1.ok || !result1.success) {
        const errorMessage = result1?.error || result1?.message || `HTTP ${response1.status}`;
        setDebugData({
          lastSyncAttempt: new Date().toISOString(),
          status: 'error',
          logs: result1.logs || [],
          error: { type: result1.errorType || 'SYNC_ORDERS_ERROR', message: errorMessage },
          syncResult: { success: false, message: errorMessage },
        });
        toast.error(`Siparişler: ${errorMessage}`);
        return;
      }

      // ── ADIM 2: sync-settlements ─────────────────────────────────────
      setDebugData((prev) => ({
        ...prev,
        logs: [...(result1.logs || []), {
          timestamp: new Date().toISOString(),
          step: 'Adım 2/2',
          status: 'info',
          message: 'Finansal veriler senkronize ediliyor...',
        }],
      }));

      const response2 = await fetch(`${baseUrl}/functions/v1/sync-settlements`, { method: 'POST', headers, body });
      const result2 = await response2.json();

      // ── TAMAMLANDI ───────────────────────────────────────────────────
      const allLogs = [...(result1.logs || []), ...(result2.logs || [])];

      setDebugData({
        lastSyncAttempt: new Date().toISOString(),
        status: result2.success ? 'success' : 'error',
        logs: allLogs,
        syncResult: {
          success: result2.success,
          syncedCount: result1.syncedCount || 0,
          message: result2.success
            ? `Tamamlandı — ${result1.syncedCount || 0} sipariş, ${result2.syncedCount || 0} finansal kayıt`
            : result2.error || 'Finansal veriler alınamadı',
        },
      });

      if (result2.success) {
        toast.success(`Güncellendi — ${result1.syncedCount || 0} sipariş, ${result2.syncedCount || 0} finansal kayıt`);
      } else {
        toast.success(`${result1.syncedCount || 0} sipariş güncellendi`);
        toast.error(`Finansal veriler: ${result2.error || 'hata'}`);
      }

    } catch (error) {
      console.error('Sync error:', error);
      setDebugData({
        lastSyncAttempt: new Date().toISOString(),
        status: 'error',
        logs: [{
          timestamp: new Date().toISOString(),
          step: 'İstemci Hatası',
          status: 'error',
          message: error instanceof Error ? error.message : 'Bilinmeyen hata oluştu',
        }],
        error: { type: 'CLIENT_ERROR', message: error instanceof Error ? error.message : 'Bilinmeyen bir hata oluştu' },
        syncResult: { success: false, message: error instanceof Error ? error.message : 'Hata' },
      });
      toast.error('Bağlantı hatası oluştu');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleTestCalculations = async () => {
    if (!user) {
      toast.error('Lütfen giriş yapın');
      return;
    }

    setIsTesting(true);
    setDebugData({
      lastSyncAttempt: new Date().toISOString(),
      status: 'in_progress',
      logs: [{ timestamp: new Date().toISOString(), step: 'Başlangıç', status: 'info', message: 'Hesaplama testi başlatılıyor...' }],
    });

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setDebugData({
          lastSyncAttempt: new Date().toISOString(),
          status: 'error',
          logs: [{ timestamp: new Date().toISOString(), step: 'Oturum', status: 'error', message: 'Oturum bulunamadı' }],
          error: { type: 'SESSION_NOT_FOUND', message: 'Kullanıcı oturumu bulunamadı.' },
        });
        toast.error('Oturum bulunamadı');
        return;
      }

      const token = session.access_token;
      const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const calcResults: { calcCargo: { success: boolean; error?: string; [key: string]: unknown } | null } = { calcCargo: null };

      try {
        const response = await fetch(`${baseUrl}/functions/v1/calc-cargo-price`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}),
        });
        calcResults.calcCargo = await response.json();
      } catch (e) {
        calcResults.calcCargo = { success: false, error: e instanceof Error ? e.message : 'Bilinmeyen hata' };
      }

      const logs = [
        {
          timestamp: new Date().toISOString(),
          step: 'calc-cargo-price',
          status: (calcResults.calcCargo?.success ? 'success' : 'error') as 'success' | 'error',
          message: calcResults.calcCargo?.success
            ? `✓ Kargo fiyat hesaplama tamamlandı`
            : `✗ Kargo fiyat hesaplama hatası: ${calcResults.calcCargo?.error || JSON.stringify(calcResults.calcCargo)}`,
        },
      ];

      const allSuccess = calcResults.calcCargo?.success === true;

      setDebugData({
        lastSyncAttempt: new Date().toISOString(),
        status: allSuccess ? 'success' : 'error',
        logs,
        syncResult: {
          success: allSuccess,
          message: allSuccess ? 'Tüm hesaplamalar başarılı' : 'Bazı hesaplamalar başarısız',
        },
      });

      if (allSuccess) {
        toast.success('Hesaplama testi tamamlandı');
      } else {
        toast.error('Hesaplama testinde hata oluştu');
      }
    } catch (error) {
      setDebugData({
        lastSyncAttempt: new Date().toISOString(),
        status: 'error',
        logs: [{ timestamp: new Date().toISOString(), step: 'İstemci Hatası', status: 'error', message: error instanceof Error ? error.message : 'Bilinmeyen hata' }],
        error: { type: 'CLIENT_ERROR', message: error instanceof Error ? error.message : 'Bilinmeyen bir hata oluştu' },
      });
      toast.error('Bağlantı hatası oluştu');
    } finally {
      setIsTesting(false);
    }
  };

  const cards: KPICardProps[] = [
    {
      title: 'Bugün',
      dateRange: '15.12.2029',
      headerColor: 'bg-gradient-to-br from-blue-400 to-blue-500',
      sales: '₺694,06',
      orders: '51',
      units: '54',
      refunds: '6',
      adCost: '-₺4,31',
      estimatedRevenue: '₺430,43',
      grossProfit: '₺266,06',
      grossProfitChange: '+8,3%',
      netProfit: '₺80,19',
      netProfitChange: '+12,5%',
    },
    {
      title: 'Dün',
      dateRange: '14.12.2029',
      headerColor: 'bg-gradient-to-br from-teal-400 to-cyan-500',
      sales: '₺719,83',
      orders: '64',
      units: '67',
      refunds: '7',
      adCost: '-₺9,64',
      estimatedRevenue: '₺403,93',
      grossProfit: '₺204,63',
      grossProfitChange: '-3,2%',
      netProfit: '₺143,42',
      netProfitChange: '+5,8%',
    },
    {
      title: 'Bu Ay',
      dateRange: 'Mart',
      headerColor: 'bg-gradient-to-br from-emerald-400 to-green-500',
      sales: '₺12 441,03',
      orders: '904',
      units: '1 057',
      refunds: '52',
      adCost: '-₺214,44',
      estimatedRevenue: '₺7 802,18',
      grossProfit: '₺5 000,50',
      grossProfitChange: '-15,4%',
      netProfit: '₺3 900,30',
      netProfitChange: '-25,6%',
    },
    {
      title: 'Geçen Ay',
      dateRange: 'Şubat',
      headerColor: 'bg-gradient-to-br from-purple-400 to-violet-500',
      sales: '₺25 838,10',
      orders: '1 914',
      units: '2 219',
      refunds: '105',
      adCost: '-₺712,67',
      estimatedRevenue: '₺15 783,19',
      grossProfit: '₺10 054,21',
      grossProfitChange: '+2,1%',
      netProfit: '₺9 580,21',
      netProfitChange: '+4,6%',
    },
    {
      title: 'Özel Aralık',
      dateRange: dateRange.from && dateRange.to
        ? `${format(dateRange.from, 'dd.MM.yyyy', { locale: tr })} - ${format(dateRange.to, 'dd.MM.yyyy', { locale: tr })}`
        : 'Tarih seçin',
      headerColor: 'bg-gradient-to-br from-amber-400 to-orange-500',
      sales: '₺0,00',
      orders: '0',
      units: '0',
      refunds: '0',
      adCost: '₺0,00',
      estimatedRevenue: '₺0,00',
      grossProfit: '₺0,00',
      netProfit: '₺0,00',
      showCalendar: true,
    },
  ];

  const [activeTab, setActiveTab] = useState<'siparisler' | 'urunler'>('siparisler');

  const mockOrdersData = [
    { platform: 'trendyol', image: '/placeholder-product.jpg', sku: 'B1XLFXXJXK', orderNumber: '27 636', productName: 'Small Gift Box 5.5*6.5*2.5cm', quantity: 14, refund: 2, amount: '₺161,86', totalCost: '-₺0,81', netProfit: '₺76,94', margin: '48%', profitToCost: '92%', cargo: '₺12,50', commission: '₺8,09', penalty: '₺0,00' },
    { platform: 'trendyol', image: '/placeholder-product.jpg', sku: 'B0XLFX8JXK', orderNumber: '8 585', productName: 'Jewelry Packaging Gift Box 2.5*2.5*3cm', quantity: 11, refund: 0, amount: '₺103,89', totalCost: '-₺3,50', netProfit: '₺44,20', margin: '43%', profitToCost: '85%', cargo: '₺10,39', commission: '₺5,19', penalty: '₺0,00' },
    { platform: 'hepsiburada', image: '/placeholder-product.jpg', sku: 'B0XXXXVKNO', orderNumber: '0', productName: 'Corrugated Box 11*6*4cm', quantity: 7, refund: 1, amount: '₺173,53', totalCost: '₺0,00', netProfit: '₺56,74', margin: '33%', profitToCost: '65%', cargo: '₺17,35', commission: '₺8,68', penalty: '₺0,00' },
  ];

  const mockProductsData = [
    { platform: 'trendyol', image: '/placeholder-product.jpg', sku: 'B1XLFXXJXK', productName: 'Small Gift Box 5.5*6.5*2.5cm', quantity: 14, refund: 2, amount: '₺161,86', netProfit: '₺76,94', margin: '48%', profitToCost: '92%' },
    { platform: 'hepsiburada', image: '/placeholder-product.jpg', sku: 'B0XLFX8JXK', productName: 'Jewelry Packaging Gift Box 2.5*2.5*3cm', quantity: 11, refund: 0, amount: '₺103,89', netProfit: '₺44,20', margin: '43%', profitToCost: '85%' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8 pb-32">
      <div className="max-w-[1920px] mx-auto">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">KPI Dashboard</h1>
            <p className="text-gray-600">Satış performansınızı takip edin</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={handleTestCalculations}
              disabled={isTesting}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <FlaskConical className={`w-4 h-4 ${isTesting ? 'animate-pulse' : ''}`} />
              {isTesting ? 'Test Ediliyor...' : 'Hesaplamaları Test Et'}
            </Button>
            <Button
              onClick={handleSyncOrders}
              disabled={isSyncing}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Güncelleniyor...' : 'Verileri Güncelle'}
            </Button>
            <PlatformSelector />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
          {cards.map((card, index) => (
            <KPICard
              key={index}
              {...card}
              popoverContent={
                card.showCalendar ? (
                  <div className="p-4 space-y-4">
                    <Calendar
                      mode="range"
                      selected={{ from: dateRange.from, to: dateRange.to }}
                      onSelect={(range) => {
                        if (range) {
                          setDateRange({ from: range.from, to: range.to });
                        }
                      }}
                      locale={tr}
                      disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                      toDate={new Date()}
                      numberOfMonths={1}
                      className="rounded-md"
                      classNames={{
                        day_selected: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
                        day_range_middle: 'bg-amber-100 text-gray-900',
                        day_range_start: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
                        day_range_end: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
                        day_today: 'bg-blue-50 text-blue-900 font-semibold',
                      }}
                    />
                    <div className="flex justify-end pt-2 border-t border-gray-100">
                      <Button
                        onClick={() => { if (dateRange.from && dateRange.to) setIsPopoverOpen(false); }}
                        disabled={!dateRange.from || !dateRange.to}
                        className="bg-gradient-to-br from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Filtrele
                      </Button>
                    </div>
                  </div>
                ) : undefined
              }
            />
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="flex items-center border-b border-gray-200">
            <span className="px-6 py-3 text-sm font-medium text-gray-700">Bugün</span>
            <button
              onClick={() => setActiveTab('siparisler')}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'siparisler' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
            >
              Siparişler
            </button>
            <button
              onClick={() => setActiveTab('urunler')}
              className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'urunler' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
            >
              Ürünler
            </button>
          </div>

          <div className="overflow-x-auto">
            {activeTab === 'siparisler' ? (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {['Platform', 'Ürün Resmi', 'SKU', 'Ürün Adı', 'Sipariş Numarası', 'Adet', 'İade', 'Tutar', 'Toplam Maliyet', 'Net Kar', 'Kar / Satış Fiyatı', 'Kar / Ürün Maliyeti', 'Kargo', 'Komisyon', 'Ceza Bedeli', 'Maliyet Detayları'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {mockOrdersData.map((order, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="w-6 h-6">
                          {order.platform === 'trendyol' ? (
                            <svg className="w-6 h-6 text-orange-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18.5c-3.86-.94-6.5-4.58-6.5-8.5V8.3l6.5-3.25 6.5 3.25V12c0 3.92-2.64 7.56-6.5 8.5z" /></svg>
                          ) : (
                            <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" /></svg>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap"><div className="w-10 h-10 bg-gray-200 rounded"></div></td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.sku}</td>
                      <td className="px-4 py-4 text-sm text-gray-900 max-w-xs">{order.productName}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.orderNumber}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.quantity}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.refund}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.amount}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.totalCost}</td>
                      <td className={`px-4 py-4 whitespace-nowrap text-sm font-semibold ${order.netProfit.startsWith('-') ? 'text-red-600' : 'text-green-600'}`}>{order.netProfit}</td>
                      <td className={`px-4 py-4 whitespace-nowrap text-sm font-semibold ${parseInt(order.margin) < 0 ? 'text-red-600' : 'text-green-600'}`}>{order.margin}</td>
                      <td className={`px-4 py-4 whitespace-nowrap text-sm font-semibold ${parseInt(order.profitToCost) < 0 ? 'text-red-600' : 'text-green-600'}`}>{order.profitToCost}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.cargo}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.commission}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{order.penalty}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-blue-600 cursor-pointer hover:underline">Detaylar</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {['Platform', 'Ürün Resmi', 'SKU', 'Ürün Adı', 'Adet', 'İade', 'Tutar', 'Net Kar', 'Kar / Satış Fiyatı', 'Kar / Ürün Maliyeti'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {mockProductsData.map((product, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="w-6 h-6">
                          {product.platform === 'trendyol' ? (
                            <svg className="w-6 h-6 text-orange-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18.5c-3.86-.94-6.5-4.58-6.5-8.5V8.3l6.5-3.25 6.5 3.25V12c0 3.92-2.64 7.56-6.5 8.5z" /></svg>
                          ) : (
                            <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" /></svg>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap"><div className="w-10 h-10 bg-gray-200 rounded"></div></td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{product.sku}</td>
                      <td className="px-4 py-4 text-sm text-gray-900 max-w-xs">{product.productName}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{product.quantity}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{product.refund}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{product.amount}</td>
                      <td className={`px-4 py-4 whitespace-nowrap text-sm font-semibold ${product.netProfit.startsWith('-') ? 'text-red-600' : 'text-green-600'}`}>{product.netProfit}</td>
                      <td className={`px-4 py-4 whitespace-nowrap text-sm font-semibold ${parseInt(product.margin) < 0 ? 'text-red-600' : 'text-green-600'}`}>{product.margin}</td>
                      <td className={`px-4 py-4 whitespace-nowrap text-sm font-semibold ${parseInt(product.profitToCost) < 0 ? 'text-red-600' : 'text-green-600'}`}>{product.profitToCost}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <SyncDebugPanel
        debugData={debugData}
        onClear={() => setDebugData({ logs: [] })}
      />
    </div>
  );
}