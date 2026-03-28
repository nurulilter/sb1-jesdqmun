'use client';

import { useState, useEffect } from 'react';
import { Calculator, TrendingUp, Package } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EnhancedPieChart } from '@/components/EnhancedPieChart';
import { FunnelChart } from '@/components/FunnelChart';

interface CalculationInputs {
  purchasePrice: number;
  targetPrice: number;
  vatRate: number;
  commissionRate: number;
  shippingCost: number;
  additionalCosts: number;
}

interface CalculationResults {
  totalCosts: number;
  vatAmount: number;
  commissionAmount: number;
  netProfit: number;
  profitMargin: number;
}

export default function SatisFiyatiHesapla() {
  const [inputs, setInputs] = useState<CalculationInputs>({
    purchasePrice: 100,
    targetPrice: 200,
    vatRate: 20,
    commissionRate: 15,
    shippingCost: 10,
    additionalCosts: 5,
  });

  const [results, setResults] = useState<CalculationResults>({
    totalCosts: 0,
    vatAmount: 0,
    commissionAmount: 0,
    netProfit: 0,
    profitMargin: 0,
  });

  useEffect(() => {
    calculateResults();
  }, [inputs]);

  const calculateResults = () => {
    const { purchasePrice, targetPrice, vatRate, commissionRate, shippingCost, additionalCosts } = inputs;

    const totalCosts = purchasePrice + shippingCost;
    const commissionAmount = targetPrice * (commissionRate / 100);
    const vatAmount = (targetPrice * (vatRate / 100)) -
      (purchasePrice * (vatRate / 100)) -
      (commissionAmount * 0.2) -
      (shippingCost * 0.2) -
      (additionalCosts * 0.2);

    const netProfit = targetPrice - totalCosts - commissionAmount - vatAmount - additionalCosts;
    const profitMargin = targetPrice > 0 ? (netProfit / targetPrice) * 100 : 0;

    setResults({
      totalCosts,
      vatAmount,
      commissionAmount,
      netProfit,
      profitMargin,
    });
  };

  const handleInputChange = (field: keyof CalculationInputs, value: string) => {
    const numValue = parseFloat(value) || 0;
    setInputs(prev => ({ ...prev, [field]: numValue }));
  };

  const pieChartData = [
    { name: 'Ürün Maliyeti', value: inputs.purchasePrice, color: '#3b82f6' },
    { name: 'Kargo & Ek Giderler', value: inputs.shippingCost + inputs.additionalCosts, color: '#8b5cf6' },
    { name: 'KDV', value: results.vatAmount, color: '#ef4444' },
    { name: 'Trendyol Komisyon', value: results.commissionAmount, color: '#f59e0b' },
    { name: 'Net Kar', value: Math.max(0, results.netProfit), color: '#10b981' },
  ];

  const funnelData = [
    { name: 'Hedef Satış Fiyatı', value: inputs.targetPrice, color: '#06b6d4' },
    { name: 'Komisyon Sonrası', value: inputs.targetPrice - results.commissionAmount, color: '#3b82f6' },
    { name: 'KDV Sonrası', value: inputs.targetPrice - results.commissionAmount - results.vatAmount, color: '#8b5cf6' },
    { name: 'Maliyet Sonrası', value: inputs.targetPrice - results.commissionAmount - results.vatAmount - results.totalCosts - inputs.additionalCosts, color: '#a855f7' },
    { name: 'Net Kar', value: Math.max(0, results.netProfit), color: '#10b981' },
  ];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Calculator className="h-10 w-10 text-orange-600" />
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
              Trendyol Fiyatlandırma Hesaplayıcı
            </h1>
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Ürün fiyatlandırmanızı optimize edin ve kar marjınızı hesaplayın
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card className="shadow-xl border-slate-200 dark:border-slate-700">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-slate-800 dark:to-slate-700">
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Giriş Değerleri
                </CardTitle>
                <CardDescription>
                  Ürün maliyetlerinizi ve satış bilgilerinizi girin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label htmlFor="purchasePrice" className="text-base font-medium">
                    Ürün Alış Fiyatı
                  </Label>
                  <Input
                    id="purchasePrice"
                    type="number"
                    step="0.01"
                    value={inputs.purchasePrice}
                    onChange={(e) => handleInputChange('purchasePrice', e.target.value)}
                    className="h-12 text-lg"
                    placeholder="0.00"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="targetPrice" className="text-base font-medium">
                    Hedef Satış Fiyatı
                  </Label>
                  <div className="relative">
                    <TrendingUp className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="targetPrice"
                      type="number"
                      step="0.01"
                      value={inputs.targetPrice}
                      onChange={(e) => handleInputChange('targetPrice', e.target.value)}
                      className="pl-10 h-12 text-lg"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vatRate" className="text-base font-medium">
                      KDV Oranı (%)
                    </Label>
                    <Select
                      value={inputs.vatRate.toString()}
                      onValueChange={(value) => handleInputChange('vatRate', value)}
                    >
                      <SelectTrigger className="h-12 text-lg">
                        <SelectValue placeholder="KDV seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">%1</SelectItem>
                        <SelectItem value="10">%10</SelectItem>
                        <SelectItem value="20">%20</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="commissionRate" className="text-base font-medium">
                      Komisyon Oranı (%)
                    </Label>
                    <Input
                      id="commissionRate"
                      type="text"
                      inputMode="decimal"
                      value={inputs.commissionRate}
                      onChange={(e) => handleInputChange('commissionRate', e.target.value)}
                      className="h-12 text-lg"
                      placeholder="15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="shippingCost" className="text-base font-medium">
                      Kargo Ücreti
                    </Label>
                    <Input
                      id="shippingCost"
                      type="text"
                      inputMode="decimal"
                      value={inputs.shippingCost}
                      onChange={(e) => handleInputChange('shippingCost', e.target.value)}
                      className="h-12 text-lg"
                      placeholder="0.00"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="additionalCosts" className="text-base font-medium">
                      Ek Giderler
                    </Label>
                    <Input
                      id="additionalCosts"
                      type="text"
                      inputMode="decimal"
                      value={inputs.additionalCosts}
                      onChange={(e) => handleInputChange('additionalCosts', e.target.value)}
                      className="h-12 text-lg"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="shadow-xl border-slate-200 dark:border-slate-700">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-700">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Hesaplama Sonuçları
                </CardTitle>
                <CardDescription>
                  Kar ve maliyet analiziniz
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900">
                    <CardContent className="pt-6">
                      <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
                        Toplam Giderler
                      </p>
                      <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                        {formatCurrency(results.totalCosts)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900">
                    <CardContent className="pt-6">
                      <p className="text-sm font-medium text-red-700 dark:text-red-300 mb-1">
                        Ödenecek KDV
                      </p>
                      <p className="text-2xl font-bold text-red-900 dark:text-red-100">
                        {formatCurrency(results.vatAmount)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-900">
                    <CardContent className="pt-6">
                      <p className="text-sm font-medium text-orange-700 dark:text-orange-300 mb-1">
                        Trendyol Komisyon
                      </p>
                      <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                        {formatCurrency(results.commissionAmount)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900">
                    <CardContent className="pt-6">
                      <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300 mb-1">
                        Net Kar
                      </p>
                      <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
                        {formatCurrency(results.netProfit)}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card className={`${
                  results.profitMargin >= 20
                    ? 'bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 border-emerald-300'
                    : results.profitMargin >= 10
                    ? 'bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30 border-yellow-300'
                    : 'bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/30 dark:to-orange-950/30 border-red-300'
                } border-2`}>
                  <CardContent className="pt-6">
                    <p className="text-sm font-medium mb-2">Kar Marjı</p>
                    <p className="text-5xl font-bold mb-2">
                      {results.profitMargin.toFixed(2)}%
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {results.profitMargin >= 20
                        ? 'Mükemmel kar marjı!'
                        : results.profitMargin >= 10
                        ? 'İyi bir kar marjı'
                        : 'Düşük kar marjı - fiyatı gözden geçirin'}
                    </p>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>

            <Card className="shadow-xl border-slate-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle>Maliyet Dağılımı</CardTitle>
                <CardDescription>
                  Mouse ile üzerine gelerek detayları görün
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EnhancedPieChart data={pieChartData} formatValue={formatCurrency} />
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-8">
          <Card className="shadow-xl border-slate-200 dark:border-slate-700">
            <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-slate-800 dark:to-slate-700">
              <CardTitle>Net Kar Performansı</CardTitle>
              <CardDescription>
                Satış fiyatından net kara ulaşma süreci
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <FunnelChart data={funnelData} formatValue={formatCurrency} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
