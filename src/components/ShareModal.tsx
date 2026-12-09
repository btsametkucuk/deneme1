import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Copy,
  Check,
  Download,
  Upload,
  RotateCcw,
  Link2,
} from 'lucide-react';
import { ClassroomStore } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: ClassroomStore;
  onImportStore: (nextStore: ClassroomStore) => void;
  onResetStore: () => void;
}

export function ShareModal({
  isOpen,
  onClose,
  store,
  onImportStore,
  onResetStore,
}: ShareModalProps) {
  const [activeTab, setActiveTab] = useState<'qr' | 'backup'>('qr');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setShareUrl(window.location.href);
      setImportStatus(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'qr') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const value = shareUrl.trim() || window.location.href;
    QRCode.toCanvas(
      canvas,
      value,
      {
        width: 240,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'M',
      },
      (err) => {
        if (err) {
          setQrError('QR kod oluşturulurken geçerli bir bağlantı girin.');
        } else {
          setQrError(null);
        }
      }
    );
  }, [isOpen, activeTab, shareUrl]);

  if (!isOpen) return null;

  const handleCopyUrl = async () => {
    const value = shareUrl.trim() || window.location.href;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadPng = async () => {
    const value = shareUrl.trim() || window.location.href;
    try {
      const dataUrl = await QRCode.toDataURL(value, {
        width: 512,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'ogretmen-masasi-qr.png';
      link.click();
    } catch {
      setQrError('PNG indirme işlemi tamamlanamadı.');
    }
  };

  const handleDownloadSvg = async () => {
    const value = shareUrl.trim() || window.location.href;
    try {
      const svg = await QRCode.toString(value, {
        type: 'svg',
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      });
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ogretmen-masasi-qr.svg';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setQrError('SVG indirme işlemi tamamlanamadı.');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ogretmen-masasi-yedek-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ClassroomStore;
        if (
          parsed &&
          Array.isArray(parsed.plans) &&
          Array.isArray(parsed.students) &&
          Array.isArray(parsed.contents)
        ) {
          onImportStore(parsed);
          setImportStatus('Yedek dosyası başarıyla yüklendi.');
        } else {
          setImportStatus('Geçersiz yedek dosyası formatı.');
        }
      } catch {
        setImportStatus('Dosya okunamadı. Geçerli bir JSON dosyası seçin.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[1px]"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="share-modal-title" className="font-display text-lg font-semibold text-slate-900">
            Uygulamayı Paylaş
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('qr')}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'qr'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              QR Kod ile Paylaş
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('backup')}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'backup'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              GitHub Pages ve Yedek
            </button>
          </div>
        </div>

        {activeTab === 'qr' ? (
          <div className="p-6 space-y-5">
            <div className="flex flex-col items-center justify-center py-5 px-4 bg-slate-50 border border-slate-200 rounded-xl">
              {qrError ? (
                <p className="text-sm text-red-700 text-center py-12">{qrError}</p>
              ) : (
                <canvas
                  ref={canvasRef}
                  aria-label="Uygulama paylaşım QR kodu"
                  className="rounded-lg bg-white p-2 border border-slate-200"
                />
              )}
              <p className="mt-3 text-xs text-slate-500 text-center">
                Öğrenciler veya meslektaşlarınız telefon kamerasıyla tarayarak doğrudan erişebilir.
              </p>
            </div>

            <div>
              <label
                htmlFor="share-url-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Paylaşılacak Bağlantı (veya GitHub Pages Adresiniz)
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Link2
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="share-url-input"
                    type="url"
                    value={shareUrl}
                    onChange={(e) => setShareUrl(e.target.value)}
                    placeholder="https://kullaniciadi.github.io/ogretmen-masasi/"
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopyala</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>PNG İndir</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>SVG İndir</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs text-slate-700 leading-relaxed">
              <div className="font-display text-sm font-semibold text-slate-900">
                GitHub Pages ile Yayınlama
              </div>
              <p>
                Uygulama tamamen tarayıcı tabanlıdır ve verilerinizi yerel olarak saklar. Derlenen{' '}
                <code className="font-mono bg-white px-1 py-0.5 border border-slate-200 rounded">
                  dist/index.html
                </code>{' '}
                çıktısı göreceli yollar (<code className="font-mono">./</code>) kullanır.
              </p>
              <ol className="list-decimal list-inside space-y-1 text-slate-600">
                <li>
                  Projede <code className="font-mono text-slate-800">npm run build</code> komutunu çalıştırın.
                </li>
                <li>
                  Oluşan <code className="font-mono text-slate-800">dist/</code> klasörünü GitHub Pages kaynağınız olarak yayınlayın.
                </li>
                <li>
                  Yayınlanan adresi sol sekmedeki alana yapıştırıp sınıfınız için QR kod indirin.
                </li>
              </ol>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-medium text-slate-700">
                Cihazlar Arası Veri Taşıma (JSON Yedek)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Verileri Dışa Aktar</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Yedekten Yükle</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>
              {importStatus && (
                <p className="text-xs font-medium text-blue-700">{importStatus}</p>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">Örnek başlangıç verilerine dön</span>
              <button
                type="button"
                onClick={() => {
                  onResetStore();
                  setImportStatus('Örnek sınıf ve plan verileri geri yüklendi.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Sıfırla</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
