"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader as Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function EndpointlerPage() {
  const [loading, setLoading] = useState(false);
  const [productsData, setProductsData] = useState<any>(null);
  const [debugData, setDebugData] = useState<any>(null);
  const [debugApiUrl, setDebugApiUrl] = useState<string | null>(null);
  const [settlementsData, setSettlementsData] = useState<any>(null);
  const [settlementsApiUrl, setSettlementsApiUrl] = useState<string | null>(null);
  const [metadataDebug, setMetadataDebug] = useState<any>(null);
  const [testOrdersData, setTestOrdersData] = useState<any>(null);
  const [testOrdersApiUrl, setTestOrdersApiUrl] = useState<string | null>(null);
  const [testSettlementsData, setTestSettlementsData] = useState<any>(null);
  const [claimsData, setClaimsData] = useState<any>(null);
  const [claimsApiUrl, setClaimsApiUrl] = useState<string | null>(null);
  const [otherFinancialsData, setOtherFinancialsData] = useState<any>(null);
  const [otherFinancialsApiUrl, setOtherFinancialsApiUrl] = useState<string | null>(null);
  const [cargoData, setCargoData] = useState<any>(null);
  const [cargoApiUrl, setCargoApiUrl] = useState<string | null>(null);
  const [cargoItemsApiUrl, setCargoItemsApiUrl] = useState<string | null>(null);
  const [platformServiceFeeData, setPlatformServiceFeeData] = useState<any>(null);
  const [platformServiceFeeApiUrl, setPlatformServiceFeeApiUrl] = useState<string | null>(null);
  const [cargoItemsData, setCargoItemsData] = useState<any>(null);
  const [cargoItemsLoading, setCargoItemsLoading] = useState(false);
  const [cargoItemsInvoiceInput, setCargoItemsInvoiceInput] = useState('DDF2026007437148');
  const { toast } = useToast();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data: credentials, error: credError } = await supabase
        .from('trendyol_credentials')
        .select('seller_id, api_key, api_secret')
        .maybeSingle();

      if (credError || !credentials) {
        toast({
          title: 'API Bilgileri Eksik',
          description: 'Lütfen ayarlardan API bilgilerinizi girin.',
          variant: 'destructive',
        });
        return;
      }

      const apiUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/trendyol-products`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sellerId: credentials.seller_id,
          apiKey: credentials.api_key,
          apiSecret: credentials.api_secret,
        }),
      });

      const data = await response.json();
      setProductsData(data);
    } catch (error) {
      console.error("Ürünler yüklenirken hata:", error);
      setProductsData({ error: "Ürünler yüklenemedi" });
    } finally {
      setLoading(false);
    }
  };


  const fetchDebugOrders = async () => {
    setLoading(true);
    setDebugData(null);
    setDebugApiUrl(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/trendyol/debug-orders', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          title: 'Hata',
          description: result.error || 'Veriler yüklenemedi',
          variant: 'destructive',
        });
        return;
      }

      setDebugApiUrl(result.apiUrl);
      setDebugData(result.data);

      toast({
        title: 'Başarılı',
        description: 'Ham veriler başarıyla yüklendi',
      });
    } catch (error) {
      console.error("Debug verileri yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDebugSettlements = async () => {
    setLoading(true);
    setSettlementsData(null);
    setSettlementsApiUrl(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/trendyol/debug-settlements', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          title: 'Hata',
          description: result.error || 'Geri ödeme verileri yüklenemedi',
          variant: 'destructive',
        });
        return;
      }

      setSettlementsApiUrl(result.apiUrl);
      setSettlementsData(result.data);

      toast({
        title: 'Başarılı',
        description: 'Geri ödeme verileri başarıyla yüklendi',
      });
    } catch (error) {
      console.error("Geri ödeme verileri yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadataDebug = async () => {
    setLoading(true);
    setMetadataDebug(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const apiUrl = `${supabaseUrl}/functions/v1/trendyol-debug`;

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      setMetadataDebug(result);

      if (result.success) {
        toast({
          title: 'Başarılı',
          description: 'API metadata bilgileri yüklendi',
        });
      } else {
        toast({
          title: 'Hata',
          description: result.error || 'Veriler yüklenemedi',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error("Metadata debug verileri yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTestOrders = async () => {
    setLoading(true);
    setTestOrdersData(null);
    setTestOrdersApiUrl(null);

    try {
      const { data: credentials, error: credError } = await supabase
        .from('trendyol_credentials')
        .select('seller_id, api_key, api_secret')
        .maybeSingle();

      if (credError || !credentials) {
        toast({
          title: 'API Bilgileri Eksik',
          description: 'Lütfen ayarlardan API bilgilerinizi girin.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/trendyol/test-orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sellerId: credentials.seller_id,
          apiKey: credentials.api_key,
          apiSecret: credentials.api_secret,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          title: 'Hata',
          description: result.error || result.details || 'Veriler yüklenemedi',
          variant: 'destructive',
        });
        setTestOrdersData(result);
        return;
      }

      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 10);
      const apiUrl = `https://api.trendyol.com/sapigw/suppliers/${credentials.seller_id}/orders?orderByField=PackageLastModifiedDate&orderByDirection=DESC&size=200&page=0&startDate=${startDate.getTime()}&endDate=${endDate.getTime()}`;

      setTestOrdersApiUrl(apiUrl);
      setTestOrdersData(result);

      toast({
        title: 'Başarılı',
        description: `${result.content?.length || 0} sipariş yüklendi`,
      });
    } catch (error) {
      console.error("Test siparişleri yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTestSettlements = async () => {
    setLoading(true);
    setTestSettlementsData(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/trendyol/test-settlements', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          title: 'Hata',
          description: result.error || 'Test verileri yüklenemedi',
          variant: 'destructive',
        });
        setTestSettlementsData(result);
        return;
      }

      setTestSettlementsData(result);

      const successCount = result.summary?.successfulTests || 0;
      const failCount = result.summary?.failedTests || 0;

      toast({
        title: successCount > 0 ? 'Test Tamamlandı' : 'Test Başarısız',
        description: `${successCount} başarılı, ${failCount} başarısız test`,
        variant: successCount > 0 ? 'default' : 'destructive',
      });
    } catch (error) {
      console.error("Test settlements yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDebugClaims = async () => {
    setLoading(true);
    setClaimsData(null);
    setClaimsApiUrl(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/trendyol/debug-claims', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          title: 'Hata',
          description: result.error || 'İade verileri yüklenemedi',
          variant: 'destructive',
        });
        setClaimsData(result);
        setClaimsApiUrl(result.apiUrl || null);
        return;
      }

      setClaimsApiUrl(result.apiUrl);
      setClaimsData(result.data);

      const count = result.recordCount || 0;
      toast({
        title: 'Başarılı',
        description: `${count} iade/iptal kaydı yüklendi`,
      });
    } catch (error) {
      console.error("İade verileri yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDebugOtherFinancials = async () => {
    setLoading(true);
    setOtherFinancialsData(null);
    setOtherFinancialsApiUrl(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/trendyol/debug-otherfinancials', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          title: 'Hata',
          description: result.error || 'Finansal veriler yüklenemedi',
          variant: 'destructive',
        });
        setOtherFinancialsData(result);
        setOtherFinancialsApiUrl(result.apiUrl || null);
        return;
      }

      setOtherFinancialsApiUrl(result.apiUrl);
      setOtherFinancialsData(result.data);

      const count = result.recordCount || 0;
      toast({
        title: 'Başarılı',
        description: `${count} finansal kayıt yüklendi`,
      });
    } catch (error) {
      console.error("Finansal veriler yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPlatformServiceFee = async () => {
    setLoading(true);
    setPlatformServiceFeeData(null);
    setPlatformServiceFeeApiUrl(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/trendyol/debug-platform-service-fee', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          title: 'Hata',
          description: result.error || 'Platform servis bedeli verileri yüklenemedi',
          variant: 'destructive',
        });
        setPlatformServiceFeeData(result);
        setPlatformServiceFeeApiUrl(result.apiUrl || null);
        return;
      }

      setPlatformServiceFeeApiUrl(result.apiUrl);
      setPlatformServiceFeeData(result.data);

      const count = result.recordCount || 0;
      toast({
        title: 'Başarılı',
        description: `${count} platform servis bedeli kaydı yüklendi`,
      });
    } catch (error) {
      console.error("Platform servis bedeli verileri yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDebugCargo = async () => {
    setLoading(true);
    setCargoData(null);
    setCargoApiUrl(null);
    setCargoItemsApiUrl(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch('/api/trendyol/debug-cargo-invoices', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          title: 'Hata',
          description: result.error || result.details || 'Kargo fatura verileri yüklenemedi',
          variant: 'destructive',
        });
        setCargoData(result);
        setCargoApiUrl(result.apiUrl || null);
        return;
      }

      setCargoApiUrl(result.apiUrl);
      setCargoItemsApiUrl(result.itemsApiUrl || null);
      setCargoData(result);

      toast({
        title: 'Başarılı',
        description: `${result.totalDeductionInvoices} DeductionInvoice'dan ${result.kargoFaturaCount} Kargo Fatura bulundu`,
      });
    } catch (error) {
      console.error("Kargo fatura verileri yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCargoInvoiceItems = async () => {
    setCargoItemsLoading(true);
    setCargoItemsData(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast({
          title: 'Oturum Bulunamadı',
          description: 'Lütfen giriş yapın.',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch(`/api/trendyol/debug-cargo-invoice-items?invoiceSerialNumber=${encodeURIComponent(cargoItemsInvoiceInput)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();
      setCargoItemsData(result);

      if (result.response?.ok) {
        toast({
          title: 'Başarılı',
          description: `HTTP ${result.response.status} — veri alındı`,
        });
      } else {
        toast({
          title: `HTTP ${result.response?.status ?? 'Hata'}`,
          description: result.response?.statusText ?? result.error ?? 'İstek başarısız',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error("Cargo invoice items yüklenirken hata:", error);
      toast({
        title: 'Hata',
        description: 'Veriler yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setCargoItemsLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">API Endpoint Test</h1>
        <p className="text-muted-foreground mt-2">
          Trendyol API'den gelen canlı verileri görüntüleyin ve field isimlerini kontrol edin.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ürünler Endpoint</CardTitle>
            <CardDescription>GET /api/trendyol/products</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchProducts} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Ürünleri Çek"
              )}
            </Button>

            {productsData && productsData.products && (
              <div className="mt-4 space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-300 text-xs">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Stock Code</th>
                        <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Title</th>
                        <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Varyant</th>
                        <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Komisyon</th>
                        <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Durum</th>
                        <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Stok</th>
                        <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Kategori</th>
                        <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Marka</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productsData.products.slice(0, 10).map((product: any, index: number) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="border border-gray-300 px-3 py-2">{product.stockCode}</td>
                          <td className="border border-gray-300 px-3 py-2">{product.title}</td>
                          <td className="border border-gray-300 px-3 py-2">{product.variant}</td>
                          <td className="border border-gray-300 px-3 py-2">%{product.commission}</td>
                          <td className="border border-gray-300 px-3 py-2">{product.status}</td>
                          <td className="border border-gray-300 px-3 py-2">{product.stock}</td>
                          <td className="border border-gray-300 px-3 py-2">{product.category}</td>
                          <td className="border border-gray-300 px-3 py-2">{product.brand}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Ham API Yanıtı:</h3>
                  <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-auto max-h-[400px] text-xs">
                    {JSON.stringify(productsData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-purple-200 bg-purple-50">
          <CardHeader>
            <CardTitle>Debug - API Metadata</CardTitle>
            <CardDescription>Trendyol Orders API'sinin sayfa bilgilerini görüntüleyin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchMetadataDebug} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "API Metadata Bilgilerini Çek"
              )}
            </Button>

            {metadataDebug && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-purple-800">API Yanıtı:</h3>
                <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[600px]">
                  <pre className="text-xs text-slate-50">
                    {JSON.stringify(metadataDebug, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle>Debug - Siparişler</CardTitle>
            <CardDescription>Son 5 siparişin ham JSON verisini görüntüleyin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchDebugOrders} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Son 5 Siparişin Ham Verisini Çek"
              )}
            </Button>

            {debugApiUrl && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-orange-800">Trendyol API Endpoint:</h3>
                <div className="bg-white border border-orange-300 p-3 rounded-md">
                  <code className="text-xs break-all text-orange-900">{debugApiUrl}</code>
                </div>
              </div>
            )}

            {debugData && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-orange-800">Ham JSON Verisi:</h3>
                <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[600px]">
                  <pre className="text-xs text-slate-50">
                    {JSON.stringify(debugData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle>Settlements - Hakediş Kayıtları</CardTitle>
            <CardDescription>Son 10 satış kaydının mali bilgilerini görüntüleyin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchDebugSettlements} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Son 10 Hakediş Kaydını Çek"
              )}
            </Button>

            {settlementsApiUrl && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-blue-800">Trendyol API Endpoint:</h3>
                <div className="bg-white border border-blue-300 p-3 rounded-md">
                  <code className="text-xs break-all text-blue-900">{settlementsApiUrl}</code>
                </div>
              </div>
            )}

            {settlementsData && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-blue-800">Ham JSON Verisi:</h3>
                <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[600px]">
                  <pre className="text-xs text-slate-50">
                    {JSON.stringify(settlementsData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle>Yeni Siparişler Endpoint - Test</CardTitle>
            <CardDescription>Aynı API endpoint'ini test etmek için kullanın</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchTestOrders} disabled={loading} className="w-full bg-green-600 hover:bg-green-700">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Yeni Siparişler Endpoint'ini Test Et"
              )}
            </Button>

            {testOrdersApiUrl && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-green-800">Trendyol API Endpoint:</h3>
                <div className="bg-white border border-green-300 p-3 rounded-md">
                  <code className="text-xs break-all text-green-900">{testOrdersApiUrl}</code>
                </div>
              </div>
            )}

            {testOrdersData && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-green-800">Ham JSON Verisi:</h3>
                <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[600px]">
                  <pre className="text-xs text-slate-50">
                    {JSON.stringify(testOrdersData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-teal-200 bg-teal-50">
          <CardHeader>
            <CardTitle>Settlements Test - Kapsamlı Test</CardTitle>
            <CardDescription>Sale ve Return işlemleri için settlements testi (14 gün)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchTestSettlements} disabled={loading} className="w-full bg-teal-600 hover:bg-teal-700">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Settlements API'yi Test Et"
              )}
            </Button>

            {testSettlementsData && (
              <div className="space-y-4">
                {testSettlementsData.dateRange && (
                  <div className="bg-white border border-teal-300 p-3 rounded-md space-y-1">
                    <h3 className="text-sm font-semibold text-teal-800">Test Bilgileri:</h3>
                    <p className="text-xs text-teal-700">
                      Tarih Aralığı: {testSettlementsData.dateRange.daysSpan} gün
                    </p>
                    <p className="text-xs text-teal-700">
                      Başlangıç: {new Date(testSettlementsData.dateRange.start).toLocaleDateString('tr-TR')}
                    </p>
                    <p className="text-xs text-teal-700">
                      Bitiş: {new Date(testSettlementsData.dateRange.end).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                )}

                {testSettlementsData.results && testSettlementsData.results.map((result: any, idx: number) => (
                  <div key={idx} className={`p-3 rounded-md border ${result.success ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-semibold">
                        {result.transactionType} - {result.success ? '✓ Başarılı' : '✗ Başarısız'}
                      </h3>
                      <span className="text-xs px-2 py-1 rounded bg-white">
                        Status: {result.statusCode}
                      </span>
                    </div>

                    {result.success && (
                      <div className="text-xs space-y-1 mb-2">
                        <p>Kayıt Sayısı: {result.recordCount}</p>
                        <p>Toplam Kayıt: {result.totalElements}</p>
                      </div>
                    )}

                    {result.apiUrl && (
                      <div className="mt-2">
                        <p className="text-xs font-semibold mb-1">API URL:</p>
                        <code className="text-xs break-all bg-white p-2 rounded block">
                          {result.apiUrl}
                        </code>
                      </div>
                    )}

                    {result.response && (
                      <details className="mt-2">
                        <summary className="text-xs font-semibold cursor-pointer">API Yanıtı</summary>
                        <div className="bg-slate-950 p-3 rounded-md overflow-auto max-h-[400px] mt-2">
                          <pre className="text-xs text-slate-50">
                            {JSON.stringify(result.response, null, 2)}
                          </pre>
                        </div>
                      </details>
                    )}
                  </div>
                ))}

                {testSettlementsData.summary && (
                  <div className="bg-white border border-teal-300 p-3 rounded-md">
                    <h3 className="text-sm font-semibold text-teal-800 mb-2">Test Özeti:</h3>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>Toplam: {testSettlementsData.summary.totalTests}</div>
                      <div className="text-green-600">Başarılı: {testSettlementsData.summary.successfulTests}</div>
                      <div className="text-red-600">Başarısız: {testSettlementsData.summary.failedTests}</div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-rose-200 bg-rose-50">
          <CardHeader>
            <CardTitle>Claims Debug - İade ve İptal Kayıtları</CardTitle>
            <CardDescription>Trendyol'dan gelen iade ve iptal taleplerini görüntüleyin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchDebugClaims} disabled={loading} className="w-full bg-rose-600 hover:bg-rose-700">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Claims Verilerini Çek"
              )}
            </Button>

            {claimsApiUrl && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-rose-800">Trendyol API Endpoint:</h3>
                <div className="bg-white border border-rose-300 p-3 rounded-md">
                  <code className="text-xs break-all text-rose-900">{claimsApiUrl}</code>
                </div>
              </div>
            )}

            {claimsData && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-rose-800">Ham JSON Verisi:</h3>
                <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[600px]">
                  <pre className="text-xs text-slate-50">
                    {JSON.stringify(claimsData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle>Other Financials Debug - Diğer Finansal Kayıtlar</CardTitle>
            <CardDescription>Komisyon, promosyon, hizmet bedeli gibi diğer finansal işlemleri görüntüleyin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchDebugOtherFinancials} disabled={loading} className="w-full bg-amber-600 hover:bg-amber-700">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Finansal Kayıtları Çek"
              )}
            </Button>

            {otherFinancialsApiUrl && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-amber-800">Trendyol API Endpoint:</h3>
                <div className="bg-white border border-amber-300 p-3 rounded-md">
                  <code className="text-xs break-all text-amber-900">{otherFinancialsApiUrl}</code>
                </div>
              </div>
            )}

            {otherFinancialsData && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-amber-800">Ham JSON Verisi:</h3>
                <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[600px]">
                  <pre className="text-xs text-slate-50">
                    {JSON.stringify(otherFinancialsData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-cyan-200 bg-cyan-50">
          <CardHeader>
            <CardTitle>Cargo Debug - Kargo Fatura Kayıtları</CardTitle>
            <CardDescription>
              Son 14 günlük kargo fatura verileri — otherfinancials API, transactionType=DeductionInvoices
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchDebugCargo} disabled={loading} className="w-full bg-cyan-600 hover:bg-cyan-700">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Kargo Fatura Verilerini Çek"
              )}
            </Button>

            {cargoApiUrl && (
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-cyan-800">Aşama 1 — otherfinancials endpoint:</h3>
                <div className="bg-white border border-cyan-300 p-3 rounded-md">
                  <code className="text-xs break-all text-cyan-900">{cargoApiUrl}</code>
                </div>
              </div>
            )}

            {cargoItemsApiUrl && (
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-cyan-800">Aşama 2 — cargoinvoice/items endpoint (ilk fatura):</h3>
                <div className="bg-white border border-cyan-300 p-3 rounded-md">
                  <code className="text-xs break-all text-cyan-900">{cargoItemsApiUrl}</code>
                </div>
              </div>
            )}

            {cargoData?.itemsRequestHeaders && (
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-cyan-800">cargoinvoice Request Headers:</h3>
                <div className="bg-slate-900 p-3 rounded-md overflow-x-auto">
                  <pre className="text-xs text-slate-100 whitespace-pre-wrap">{JSON.stringify(cargoData.itemsRequestHeaders, null, 2)}</pre>
                </div>
              </div>
            )}

            {cargoData?.itemsResponseDebug && (
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-cyan-800">
                  cargoinvoice Response —{' '}
                  <span className={`font-mono px-1.5 py-0.5 rounded text-xs ${cargoData.itemsResponseDebug.status >= 200 && cargoData.itemsResponseDebug.status < 300 ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900'}`}>
                    HTTP {cargoData.itemsResponseDebug.status}
                  </span>
                </h3>
                <div className="bg-slate-900 p-3 rounded-md overflow-x-auto max-h-64">
                  <pre className="text-xs text-slate-100 whitespace-pre-wrap">{(() => {
                    try {
                      return JSON.stringify(JSON.parse(cargoData.itemsResponseDebug.body), null, 2);
                    } catch {
                      return cargoData.itemsResponseDebug.body;
                    }
                  })()}</pre>
                </div>
              </div>
            )}

            {cargoData && (
              <div className="space-y-4">
                <div className="bg-white border border-cyan-300 p-4 rounded-md space-y-1">
                  <p className="text-sm text-cyan-900">
                    Toplam <span className="font-bold">{cargoData.totalDeductionInvoices}</span> DeductionInvoice kaydı geldi
                  </p>
                  <p className="text-sm text-cyan-900">
                    Bunların <span className="font-bold">{cargoData.kargoFaturaCount}</span> tanesi Kargo Fatura tipinde
                  </p>
                  {cargoData.usedInvoiceSerialNumber && (
                    <p className="text-sm text-cyan-900">
                      Kullanılan invoiceSerialNumber: <span className="font-mono font-bold">{cargoData.usedInvoiceSerialNumber}</span>
                    </p>
                  )}
                </div>

                {cargoData.kargoFaturalar && cargoData.kargoFaturalar.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-cyan-800">Kargo Faturaları:</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full border border-cyan-300 text-xs bg-white">
                        <thead className="bg-cyan-100">
                          <tr>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">id</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">invoiceSerialNumber</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">invoiceNumber</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">Tarih</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">Tutar (Borç)</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">Ham Alanlar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cargoData.kargoFaturalar.map((fatura: any, index: number) => (
                            <tr key={index} className="hover:bg-cyan-50">
                              <td className="border border-cyan-300 px-3 py-2 font-mono">{fatura.id ?? '-'}</td>
                              <td className="border border-cyan-300 px-3 py-2 font-mono">{fatura.invoiceSerialNumber ?? '-'}</td>
                              <td className="border border-cyan-300 px-3 py-2 font-mono">{fatura.invoiceNumber ?? '-'}</td>
                              <td className="border border-cyan-300 px-3 py-2">
                                {fatura.transactionDate
                                  ? new Date(fatura.transactionDate).toLocaleDateString('tr-TR', {
                                      day: '2-digit', month: '2-digit', year: 'numeric',
                                      hour: '2-digit', minute: '2-digit',
                                    })
                                  : '-'}
                              </td>
                              <td className="border border-cyan-300 px-3 py-2">
                                {fatura.debt != null ? `${Number(fatura.debt).toFixed(2)} TL` : '-'}
                              </td>
                              <td className="border border-cyan-300 px-3 py-2 font-mono text-slate-500">
                                {fatura.rawKeys?.join(', ') ?? '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {cargoData.ilkFaturaItems && !cargoData.ilkFaturaItems.error && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-cyan-800">
                      İlk Kargo Faturasının Detay Items:
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full border border-cyan-300 text-xs bg-white">
                        <thead className="bg-cyan-100">
                          <tr>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">shipmentPackageType</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">orderNumber</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">parcelUniqueId</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">amount</th>
                            <th className="border border-cyan-300 px-3 py-2 text-left font-semibold text-cyan-900">desi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(Array.isArray(cargoData.ilkFaturaItems)
                            ? cargoData.ilkFaturaItems
                            : cargoData.ilkFaturaItems?.content ?? cargoData.ilkFaturaItems?.items ?? []
                          ).map((item: any, index: number) => (
                            <tr key={index} className="hover:bg-cyan-50">
                              <td className="border border-cyan-300 px-3 py-2">{item.shipmentPackageType ?? '-'}</td>
                              <td className="border border-cyan-300 px-3 py-2">{item.orderNumber ?? '-'}</td>
                              <td className="border border-cyan-300 px-3 py-2 font-mono">{item.parcelUniqueId ?? '-'}</td>
                              <td className="border border-cyan-300 px-3 py-2">
                                {item.amount != null ? `${Number(item.amount).toFixed(2)} TL` : '-'}
                              </td>
                              <td className="border border-cyan-300 px-3 py-2">{item.desi ?? '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {cargoData.ilkFaturaItems?.error && (
                  <div className="bg-red-50 border border-red-300 p-3 rounded-md space-y-1">
                    <p className="text-xs text-red-800 font-semibold">Items endpoint hatası (status: {cargoData.ilkFaturaItems.statusCode}):</p>
                    <p className="text-xs text-red-700">{cargoData.ilkFaturaItems.details}</p>
                  </div>
                )}

                {cargoData.testResults && cargoData.testResults.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-cyan-800">Manuel ID Test Sonuçları (4 adet):</h3>
                    <div className="space-y-2">
                      {cargoData.testResults.map((r: any) => (
                        <div
                          key={r.id}
                          className={`border rounded-md p-3 space-y-1 ${r.ok ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded ${r.ok ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900'}`}>
                              HTTP {r.status}
                            </span>
                            <span className="text-xs font-mono font-semibold text-slate-800">{r.id}</span>
                          </div>
                          <code className="text-xs break-all text-slate-600">{r.url}</code>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="border-emerald-200 bg-emerald-50 md:col-span-2">
          <CardHeader>
            <CardTitle>Yeni Kargo Fatura Items Endpoint</CardTitle>
            <CardDescription>
              GET /integration/finance/che/sellers/{'{sellerId}'}/cargo-invoice/{'{invoiceSerialNumber}'}/items — apigw.trendyol.com
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Input
                value={cargoItemsInvoiceInput}
                onChange={(e) => setCargoItemsInvoiceInput(e.target.value)}
                placeholder="invoiceSerialNumber (örn: DDF2026007437148)"
                className="font-mono text-sm bg-white"
              />
              <Button
                onClick={fetchCargoInvoiceItems}
                disabled={cargoItemsLoading || !cargoItemsInvoiceInput.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 shrink-0"
              >
                {cargoItemsLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Yükleniyor...
                  </>
                ) : (
                  "Test Et"
                )}
              </Button>
            </div>

            {cargoItemsData?.apiUrl && (
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-emerald-800">İstek URL:</h3>
                <div className="bg-white border border-emerald-300 p-3 rounded-md">
                  <code className="text-xs break-all text-emerald-900">{cargoItemsData.apiUrl}</code>
                </div>
              </div>
            )}

            {cargoItemsData?.requestHeaders && (
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-emerald-800">Gönderilen Headers:</h3>
                <div className="bg-slate-900 p-3 rounded-md overflow-x-auto">
                  <pre className="text-xs text-slate-100 whitespace-pre-wrap">{JSON.stringify(cargoItemsData.requestHeaders, null, 2)}</pre>
                </div>
              </div>
            )}

            {cargoItemsData?.response && (
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-emerald-800">
                  Yanıt —{' '}
                  <span className={`font-mono px-1.5 py-0.5 rounded text-xs ${cargoItemsData.response.ok ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900'}`}>
                    HTTP {cargoItemsData.response.status} {cargoItemsData.response.statusText}
                  </span>
                </h3>
                {cargoItemsData.response.parseError && (
                  <p className="text-xs text-red-600 font-medium">{cargoItemsData.response.parseError}</p>
                )}
                <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[500px]">
                  <pre className="text-xs text-slate-50">
                    {typeof cargoItemsData.response.body === 'string'
                      ? cargoItemsData.response.body
                      : JSON.stringify(cargoItemsData.response.body, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-violet-200 bg-violet-50">
          <CardHeader>
            <CardTitle>Platform Servis Bedeli</CardTitle>
            <CardDescription>
              transactionType=DeductionInvoices &amp; transactionSubType=PlatformServiceFee — Son 14 günlük ham veriler
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={fetchPlatformServiceFee} disabled={loading} className="w-full bg-violet-600 hover:bg-violet-700">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                "Platform Servis Bedeli Verilerini Çek"
              )}
            </Button>

            {platformServiceFeeApiUrl && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-violet-800">Trendyol API Endpoint:</h3>
                <div className="bg-white border border-violet-300 p-3 rounded-md">
                  <code className="text-xs break-all text-violet-900">{platformServiceFeeApiUrl}</code>
                </div>
              </div>
            )}

            {platformServiceFeeData && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-violet-800">Ham JSON Verisi:</h3>
                <div className="bg-slate-950 p-4 rounded-md overflow-auto max-h-[600px]">
                  <pre className="text-xs text-slate-50">
                    {JSON.stringify(platformServiceFeeData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
