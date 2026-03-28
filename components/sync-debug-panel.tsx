'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, Copy, CircleCheck as CheckCircle2, Circle as XCircle, CircleAlert as AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

export interface SyncDebugLog {
  timestamp: string;
  step: string;
  status: 'success' | 'error' | 'warning' | 'info';
  message: string;
  details?: any;
}

export interface SyncDebugData {
  lastSyncAttempt?: string;
  status?: 'success' | 'error' | 'in_progress';
  totalSteps?: number;
  completedSteps?: number;
  logs: SyncDebugLog[];
  error?: {
    type: string;
    message: string;
    statusCode?: number;
    details?: any;
    apiRequest?: {
      url: string;
      method: string;
      headers: Record<string, string>;
    };
    apiResponse?: {
      status: number;
      statusText: string;
      body?: any;
    };
  };
  syncResult?: {
    success: boolean;
    syncedCount?: number;
    totalPages?: number;
    message?: string;
  };
}

interface SyncDebugPanelProps {
  debugData: SyncDebugData;
  onClear?: () => void;
}

export function SyncDebugPanel({ debugData, onClear }: SyncDebugPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Panoya kopyalandı');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-blue-500 animate-spin" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'in_progress':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const formatJson = (obj: any) => {
    return JSON.stringify(obj, null, 2);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 ml-64">
      <Card className={`rounded-t-lg border-t-2 shadow-2xl transition-all duration-300 ${
        debugData.status === 'error' ? 'border-t-red-500' :
        debugData.status === 'success' ? 'border-t-green-500' :
        'border-t-blue-500'
      }`}>
        <div
          className={`px-6 py-4 cursor-pointer flex items-center justify-between ${
            debugData.status === 'error' ? 'bg-red-50' :
            debugData.status === 'success' ? 'bg-green-50' :
            'bg-gray-50'
          }`}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-3">
            {getStatusIcon(debugData.status || 'info')}
            <div>
              <h3 className="font-semibold text-gray-900">Senkronizasyon Detayları</h3>
              <p className="text-sm text-gray-600">
                {debugData.lastSyncAttempt
                  ? `Son deneme: ${new Date(debugData.lastSyncAttempt).toLocaleString('tr-TR')}`
                  : 'Henüz senkronizasyon yapılmadı'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {debugData.status === 'in_progress' && debugData.totalSteps && (
              <div className="text-sm text-gray-600">
                {debugData.completedSteps}/{debugData.totalSteps} adım tamamlandı
              </div>
            )}
            {onClear && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
              >
                Temizle
              </Button>
            )}
            {isExpanded ? (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            )}
          </div>
        </div>

        {isExpanded && (
          <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4 bg-white">
            {debugData.syncResult && (
              <div className={`p-4 rounded-lg border ${getStatusColor(debugData.syncResult.success ? 'success' : 'error')}`}>
                <div className="flex items-center gap-2 mb-2">
                  {getStatusIcon(debugData.syncResult.success ? 'success' : 'error')}
                  <h4 className="font-semibold text-gray-900">Sonuç</h4>
                </div>
                <p className="text-sm text-gray-700">{debugData.syncResult.message}</p>
                {debugData.syncResult.syncedCount !== undefined && (
                  <p className="text-sm text-gray-600 mt-1">
                    Senkronize edilen sipariş: {debugData.syncResult.syncedCount}
                  </p>
                )}
                {debugData.syncResult.totalPages !== undefined && (
                  <p className="text-sm text-gray-600">
                    Toplam sayfa: {debugData.syncResult.totalPages}
                  </p>
                )}
              </div>
            )}

            {debugData.error && (
              <div className="p-4 rounded-lg border border-red-200 bg-red-50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <h4 className="font-semibold text-red-900">Hata Detayları</h4>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(formatJson(debugData.error))}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>

                {debugData.error.statusCode && (
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-bold ${
                        debugData.error.statusCode >= 500
                          ? 'bg-red-600 text-white'
                          : debugData.error.statusCode >= 400
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-500 text-white'
                      }`}>
                        HTTP {debugData.error.statusCode}
                      </span>
                    </div>
                    <div className="text-sm text-red-800">
                      {debugData.error.statusCode === 401 && 'Kimlik dogrulama basarisiz (JWT gecersiz veya eksik)'}
                      {debugData.error.statusCode === 403 && 'Erisim engellendi (yetki yok)'}
                      {debugData.error.statusCode === 404 && 'Edge function bulunamadi'}
                      {debugData.error.statusCode === 500 && 'Sunucu hatasi'}
                      {debugData.error.statusCode === 504 && 'Istek zaman asimina ugradi'}
                      {![401, 403, 404, 500, 504].includes(debugData.error.statusCode) &&
                        `HTTP durum kodu: ${debugData.error.statusCode}`}
                    </div>
                  </div>
                )}

                {debugData.error.type === 'GATEWAY_AUTH_ERROR' && (
                  <div className="p-3 rounded-md bg-amber-50 border border-amber-200">
                    <p className="text-sm font-medium text-amber-900">Gateway Kimlik Dogrulama Hatasi</p>
                    <p className="text-xs text-amber-700 mt-1">
                      Bu hata Supabase API Gateway seviyesinde olustu. Edge function koduna ulasilamadi.
                      Authorization ve apikey header&apos;larini kontrol edin.
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium text-red-800">Hata Tipi</p>
                  <p className="text-sm text-red-700 font-mono bg-red-100 p-2 rounded mt-1">
                    {debugData.error.type}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-red-800">Hata Mesajı</p>
                  <p className="text-sm text-red-700 bg-red-100 p-2 rounded mt-1">
                    {debugData.error.message}
                  </p>
                </div>

                {debugData.error.apiRequest && (
                  <div>
                    <button
                      onClick={() => toggleSection('apiRequest')}
                      className="flex items-center gap-2 text-sm font-medium text-red-800 hover:text-red-900"
                    >
                      {expandedSections['apiRequest'] ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                      API İsteği
                    </button>
                    {expandedSections['apiRequest'] && (
                      <pre className="text-xs text-red-700 bg-red-100 p-3 rounded mt-2 overflow-x-auto">
                        {formatJson({
                          url: debugData.error.apiRequest.url,
                          method: debugData.error.apiRequest.method,
                          headers: debugData.error.apiRequest.headers
                        })}
                      </pre>
                    )}
                  </div>
                )}

                {debugData.error.apiResponse && (
                  <div>
                    <button
                      onClick={() => toggleSection('apiResponse')}
                      className="flex items-center gap-2 text-sm font-medium text-red-800 hover:text-red-900"
                    >
                      {expandedSections['apiResponse'] ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                      API Yanıtı
                    </button>
                    {expandedSections['apiResponse'] && (
                      <pre className="text-xs text-red-700 bg-red-100 p-3 rounded mt-2 overflow-x-auto">
                        {formatJson(debugData.error.apiResponse)}
                      </pre>
                    )}
                  </div>
                )}

                {debugData.error.details && (
                  <div>
                    <button
                      onClick={() => toggleSection('errorDetails')}
                      className="flex items-center gap-2 text-sm font-medium text-red-800 hover:text-red-900"
                    >
                      {expandedSections['errorDetails'] ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                      Ek Detaylar
                    </button>
                    {expandedSections['errorDetails'] && (
                      <pre className="text-xs text-red-700 bg-red-100 p-3 rounded mt-2 overflow-x-auto">
                        {typeof debugData.error.details === 'string'
                          ? debugData.error.details
                          : formatJson(debugData.error.details)}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            )}

            {debugData.logs && debugData.logs.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Senkronizasyon Adımları
                </h4>
                <div className="space-y-2">
                  {debugData.logs.map((log, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border ${getStatusColor(log.status)}`}
                    >
                      <div className="flex items-start gap-3">
                        {getStatusIcon(log.status)}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-gray-900">{log.step}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(log.timestamp).toLocaleTimeString('tr-TR')}
                            </p>
                          </div>
                          <p className="text-sm text-gray-700">{log.message}</p>
                          {log.details && (
                            <div className="mt-2">
                              <button
                                onClick={() => toggleSection(`log-${index}`)}
                                className="text-xs text-gray-600 hover:text-gray-800 flex items-center gap-1"
                              >
                                {expandedSections[`log-${index}`] ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
                                Detayları Göster
                              </button>
                              {expandedSections[`log-${index}`] && (
                                <pre className="text-xs text-gray-700 bg-gray-100 p-2 rounded mt-1 overflow-x-auto">
                                  {typeof log.details === 'string'
                                    ? log.details
                                    : formatJson(log.details)}
                                </pre>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
