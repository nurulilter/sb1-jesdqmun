'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader as Loader2, Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function SettingsPage() {
  const [sellerId, setSellerId] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadCredentials();
  }, []);

  const loadCredentials = async () => {
    setFetching(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        console.error('No user found');
        return;
      }

      const { data, error } = await supabase
        .from('trendyol_credentials')
        .select('seller_id, api_key, api_secret')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error loading credentials:', error);
      }

      if (data) {
        setSellerId(data.seller_id || '');
        setApiKey(data.api_key || '');
        setApiSecret(data.api_secret || '');
      }
    } catch (error) {
      console.error('Error loading credentials:', error);
      toast({
        title: 'Hata',
        description: 'Ayarlar yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setFetching(false);
    }
  };

  const saveCredentials = async () => {
    if (!sellerId || !apiKey || !apiSecret) {
      toast({
        title: 'Eksik Bilgi',
        description: 'Lütfen tüm alanları doldurun.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data: existing } = await supabase
        .from('trendyol_credentials')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      let result;
      if (existing) {
        result = await supabase
          .from('trendyol_credentials')
          .update({
            seller_id: sellerId,
            api_key: apiKey,
            api_secret: apiSecret,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);
      } else {
        result = await supabase
          .from('trendyol_credentials')
          .insert({
            user_id: user.id,
            seller_id: sellerId,
            api_key: apiKey,
            api_secret: apiSecret,
          });
      }

      if (result.error) {
        throw result.error;
      }

      toast({
        title: 'Başarılı',
        description: 'API bilgileriniz kaydedildi.',
      });
    } catch (error) {
      console.error('Error saving credentials:', error);
      toast({
        title: 'Hata',
        description: 'Kayıt sırasında bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-800">Ayarlar</h1>
        </div>

        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-gray-800">Trendyol API Bilgileri</CardTitle>
            <CardDescription>
              Trendyol satıcı panelinden API bilgilerinizi girin.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sellerId" className="text-gray-700">
                Seller ID
              </Label>
              <Input
                id="sellerId"
                type="text"
                placeholder="Trendyol Seller ID"
                value={sellerId}
                onChange={(e) => setSellerId(e.target.value)}
                className="border-gray-300"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apiKey" className="text-gray-700">
                API Key
              </Label>
              <Input
                id="apiKey"
                type="text"
                placeholder="API Key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="border-gray-300"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apiSecret" className="text-gray-700">
                API Secret
              </Label>
              <Input
                id="apiSecret"
                type="password"
                placeholder="API Secret"
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
                className="border-gray-300"
              />
            </div>

            <Button
              onClick={saveCredentials}
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Kaydet
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
