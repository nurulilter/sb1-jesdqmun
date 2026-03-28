'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Copy,
  Download,
  RefreshCw,
  FileSpreadsheet,
  FileCode,
} from 'lucide-react';

interface Product {
  id: string;
  variants: string;
  image: string;
  name: string;
  size: string;
  sku: string;
  cost: string;
  kdvRate: string;
  desi: string;
  extraCost: string;
  brand: string;
  stockCode: string;
  color: string;
}

const mockProducts: Product[] = [
  {
    id: '1',
    variants: 'Tek Varyantlı Ürün',
    image: '/placeholder-product.jpg',
    name: 'Fisto Yakalı Kot Elbise',
    size: 'Standart',
    sku: 'VNT01',
    cost: '---',
    kdvRate: '20',
    desi: '1',
    extraCost: '0',
    brand: 'Mavi',
    stockCode: 'KT093',
    color: 'Mavi',
  },
  {
    id: '2',
    variants: 'Tek Varyantlı Ürün',
    image: '/placeholder-product.jpg',
    name: 'Nakışlı Bebe Yaka',
    size: 'Standart',
    sku: 'NKB029',
    cost: '---',
    kdvRate: '20',
    desi: '1',
    extraCost: '0',
    brand: 'Koton',
    stockCode: 'YK924',
    color: 'Beyaz',
  },
  {
    id: '3',
    variants: 'Tek Varyantlı Ürün',
    image: '/placeholder-product.jpg',
    name: 'Çocuk Spor Ayakkabı',
    size: 'Standart',
    sku: 'AK2-0283',
    cost: '---',
    kdvRate: '20',
    desi: '1',
    extraCost: '0',
    brand: 'Adidas',
    stockCode: 'Ads923',
    color: 'Siyah',
  },
];

export default function Urunlerim() {
  const [products, setProducts] = useState<Product[]>(mockProducts);

  const handleCopySKU = (sku: string) => {
    navigator.clipboard.writeText(sku);
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-[1920px] mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Ürünlerim</h1>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 rounded-lg"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Verileri Güncelle
            </Button>
            <Button className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm hover:shadow-md transition-all duration-200 rounded-lg">
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Excel Dosyasını İndir
            </Button>
            <Button className="bg-blue-500 hover:bg-blue-600 text-white shadow-sm hover:shadow-md transition-all duration-200 rounded-lg">
              <FileCode className="w-4 h-4 mr-2" />
              Excel İle İçeri Aktar
            </Button>
            <Button className="bg-gray-500 hover:bg-gray-600 text-white shadow-sm hover:shadow-md transition-all duration-200 rounded-lg">
              <FileCode className="w-4 h-4 mr-2" />
              XML Yükle
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Varyantlar
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ürün Bilgisi
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SKU
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ürün Maliyeti (KDV Dahil)
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Maliyet KDV Oranı
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Desi
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ekstra Gider
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Marka / Stok Kodu
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Beden / Renk
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product, index) => (
                  <tr
                    key={product.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-6">
                      <div className="text-sm text-gray-700 whitespace-nowrap">
                        {product.variants}
                      </div>
                    </td>
                    <td className="px-4 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                          <div className="w-12 h-12 bg-gray-300 rounded"></div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {product.name}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Beden:{' '}
                            <span className="text-gray-700 font-medium">
                              {product.size}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-6">
                      <div className="flex items-center gap-2">
                        <div className="text-sm text-gray-700 font-mono bg-gray-50 px-3 py-1.5 rounded-md border border-gray-200">
                          {product.sku}
                        </div>
                        <button
                          onClick={() => handleCopySKU(product.sku)}
                          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <Copy className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-6">
                      <Input
                        type="text"
                        defaultValue={product.cost}
                        placeholder="0.00"
                        className="w-32 text-center bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg"
                      />
                    </td>
                    <td className="px-4 py-6">
                      <Select defaultValue={product.kdvRate}>
                        <SelectTrigger className="w-24 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">%1</SelectItem>
                          <SelectItem value="10">%10</SelectItem>
                          <SelectItem value="20">%20</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-4 py-6">
                      <Input
                        type="text"
                        defaultValue={product.desi}
                        className="w-20 text-center bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg"
                      />
                    </td>
                    <td className="px-4 py-6">
                      <Input
                        type="text"
                        defaultValue={product.extraCost}
                        placeholder="0.00"
                        className="w-24 text-center bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg"
                      />
                    </td>
                    <td className="px-4 py-6">
                      <div className="text-sm text-gray-700">
                        <div className="font-medium">{product.brand}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {product.stockCode}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-6">
                      <div className="text-sm text-gray-700">
                        <div>{product.size}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {product.color}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
