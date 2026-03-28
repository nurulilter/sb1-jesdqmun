'use client';

import { useState } from 'react';

interface FunnelDataItem {
  name: string;
  value: number;
  color: string;
}

interface FunnelChartProps {
  data: FunnelDataItem[];
  formatValue: (value: number) => string;
}

export function FunnelChart({ data, formatValue }: FunnelChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxValue = Math.max(...data.map(item => item.value));

  return (
    <div className="w-full h-full flex flex-col items-center justify-center py-8 px-4">
      <div className="w-full max-w-2xl space-y-3">
        {data.map((item, index) => {
          const widthPercentage = (item.value / maxValue) * 100;
          const isHovered = hoveredIndex === index;
          const baseWidth = Math.max(widthPercentage, 20);

          return (
            <div
              key={index}
              className="relative flex flex-col items-center transition-all duration-300"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div
                className="relative group cursor-pointer transition-all duration-500 ease-out"
                style={{
                  width: `${isHovered ? Math.min(baseWidth + 5, 100) : baseWidth}%`,
                  clipPath: 'polygon(10% 0%, 90% 0%, 95% 100%, 5% 100%)',
                  transform: isHovered ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                <div
                  className="h-20 flex items-center justify-center relative overflow-hidden"
                  style={{
                    backgroundColor: item.color,
                    boxShadow: isHovered
                      ? `0 8px 30px ${item.color}80, 0 0 40px ${item.color}40`
                      : `0 4px 15px ${item.color}40`,
                    transition: 'all 0.3s ease',
                  }}
                >
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(135deg, transparent 0%, white 50%, transparent 100%)`,
                      animation: isHovered ? 'shimmer 1.5s infinite' : 'none',
                    }}
                  />
                  <div className="relative z-10 text-center px-4">
                    <div
                      className={`font-bold text-white transition-all duration-300 ${
                        isHovered ? 'text-xl' : 'text-lg'
                      }`}
                    >
                      {item.name}
                    </div>
                    <div
                      className={`text-white/90 font-semibold transition-all duration-300 ${
                        isHovered ? 'text-base' : 'text-sm'
                      }`}
                    >
                      {formatValue(item.value)}
                    </div>
                  </div>

                  {index < data.length - 1 && (
                    <div
                      className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 z-20"
                      style={{
                        width: 0,
                        height: 0,
                        borderLeft: '12px solid transparent',
                        borderRight: '12px solid transparent',
                        borderTop: `12px solid ${item.color}`,
                        filter: isHovered ? 'brightness(1.2)' : 'brightness(1)',
                        transition: 'filter 0.3s ease',
                      }}
                    />
                  )}
                </div>
              </div>

              {isHovered && (
                <div className="absolute -right-4 top-1/2 transform -translate-y-1/2 animate-in fade-in slide-in-from-left-2 duration-300">
                  <div
                    className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl px-4 py-3 border-2"
                    style={{ borderColor: item.color }}
                  >
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {((item.value / maxValue) * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Toplam içindeki pay
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
