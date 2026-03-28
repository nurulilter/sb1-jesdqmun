'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calculator, Settings, LogOut, Network, LayoutDashboard, ShoppingBag, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';

const menuItems = [
  {
    name: 'Yeni Dashboard',
    icon: LayoutDashboard,
    path: '/yeni-dashboard',
  },
  {
    name: 'Sipariş Numaraları',
    icon: Package,
    path: '/siparis-numaralari',
  },
  {
    name: 'Satış Fiyatı Hesapla',
    icon: Calculator,
    path: '/satis-fiyati-hesapla',
  },
  {
    name: 'Ürünlerim',
    icon: ShoppingBag,
    path: '/urunlerim',
  },
  {
    name: 'Ayarlar',
    icon: Settings,
    path: '/settings',
  },
  {
    name: 'Endpointler',
    icon: Network,
    path: '/endpointler',
  },
];

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const pathname = usePathname();
  const { signOut } = useAuth();

  return (
    <div
      className={cn(
        'fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 ease-in-out z-50',
        isExpanded ? 'w-64' : 'w-20'
      )}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="flex flex-col h-full py-6">
        <div className="flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;

            return (
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  'flex items-center px-6 py-4 transition-colors duration-200',
                  isActive
                    ? 'bg-orange-50 border-l-4 border-orange-500 text-orange-600'
                    : 'text-gray-700 hover:bg-gray-50',
                  !isExpanded && 'justify-center px-0'
                )}
              >
                <Icon className={cn('w-6 h-6 flex-shrink-0', isExpanded && 'mr-4')} />
                <span
                  className={cn(
                    'whitespace-nowrap transition-opacity duration-200',
                    isExpanded ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'
                  )}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
        <div className="border-t border-gray-200 pt-4">
          <button
            onClick={signOut}
            className={cn(
              'flex items-center px-6 py-4 w-full text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors duration-200',
              !isExpanded && 'justify-center px-0'
            )}
          >
            <LogOut className={cn('w-6 h-6 flex-shrink-0', isExpanded && 'mr-4')} />
            <span
              className={cn(
                'whitespace-nowrap transition-opacity duration-200',
                isExpanded ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'
              )}
            >
              Çıkış Yap
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
