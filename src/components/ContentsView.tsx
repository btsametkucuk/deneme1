import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Star,
  Copy,
  Check,
  Pencil,
  Trash2,
  ExternalLink,
  X,
} from 'lucide-react';
import { ContentItem, ContentType } from '../types';

interface ContentsViewProps {
  contents: ContentItem[];
  onAddContent: (item: Omit<ContentItem, 'id' | 'updatedAt'>) => void;
  onUpdateContent: (item: ContentItem) => void;
  onDeleteContent: (id: string) => void;
}

const CONTENT_TYPES: ('Tümü' | ContentType)[] = [
  'Tümü',
  'Ders Notu',
  'Çalışma Kağıdı',
  'Sunum',
  'Kaynak Bağlantısı',
];

const EMPTY_CONTENT: Omit<ContentItem, 'id' | 'updatedAt'> = {
  title: '',
  subject: 'Fen Bilimleri',
  grade: '8. Sınıf',
  type: 'Ders Notu',
  summary: '',
  body: '',
  resourceUrl: '',
  favorite: false,
};

export function ContentsView({
  contents,
  onAddContent,
  onUpdateContent,
  onDeleteContent,
}: ContentsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'Tümü' | ContentType>('Tümü');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [activeContent, setActiveContent] = useState<ContentItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [formState, setFormState] =
    useState<Omit<ContentItem, 'id' | 'updatedAt'>>(EMPTY_CONTENT);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredContents = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    return contents.filter((item) => {
      if (selectedType !== 'Tümü' && item.type !== selectedType) return false;
      if (onlyFavorites && !item.favorite) return false;
      if (!q) return true;
      return (
        item.title.toLocaleLowerCase('tr').includes(q) ||
        item.subject.toLocaleLowerCase('tr').includes(q) ||
        item.summary.toLocaleLowerCase('tr').includes(q) ||
        item.body.toLocaleLowerCase('tr').includes(q)
      );
    });
  }, [contents, searchQuery, selectedType, onlyFavorites]);

  const openCreate = () => {
    setEditingItem(null);
    setFormState(EMPTY_CONTENT);
    setIsFormOpen(true);
  };

  const openEdit = (item: ContentItem) => {
    setEditingItem(item);
    setFormState({
      title: item.title,
      subject: item.subject,
      grade: item.grade,
      type: item.type,
      summary: item.summary,
      body: item.body,
      resourceUrl: item.resourceUrl ?? '',
      favorite: item.favorite,
    });
    setActiveContent(null);
    setIsFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.summary.trim()) return;
    const cleanPayload = {
      ...formState,
      resourceUrl: formState.resourceUrl?.trim() || undefined,
    };
    if (editingItem) {
      onUpdateContent({
        ...cleanPayload,
        id: editingItem.id,
        updatedAt: new Date().toISOString().split('T')[0],
      });
    } else {
      onAddContent(cleanPayload);
    }
    setIsFormOpen(false);
  };

  const handleCopy = async (item: ContentItem) => {
    const text = `${item.title}\n${item.subject} · ${item.grade} · ${item.type}\n\n${item.body}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const toggleFavorite = (item: ContentItem) => {
    const updated = { ...item, favorite: !item.favorite };
    onUpdateContent(updated);
    if (activeContent?.id === item.id) {
      setActiveContent(updated);
    }
  };

  return (
    <section aria-labelledby="contents-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            id="contents-heading"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
          >
            İçeriklerim
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ders notlarınızı, çalışma kağıtlarınızı ve dijital sınıf kaynaklarınızı düzenleyin.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Yeni İçerik Ekle</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {CONTENT_TYPES.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={() => setOnlyFavorites((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyFavorites
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-500 text-amber-600' : 'text-slate-400'}`}
              aria-hidden="true"
            />
            <span>Favoriler</span>
          </button>

          <div className="relative min-w-[240px]">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Başlık, konu veya içerik ara..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Content Cards Grid */}
      {filteredContents.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Gösterilecek içerik bulunamadı
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Arama terimini değiştirebilir veya kendi ders materyalinizi oluşturabilirsiniz.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>İçerik Oluştur</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredContents.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                {/* Clean unboxed metadata kicker */}
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 truncate">
                    <span>{item.subject}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{item.grade}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="text-slate-700 font-medium">{item.type}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item)}
                    aria-label={item.favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                    className="p-1 text-slate-400 hover:text-amber-600 transition-colors cursor-pointer shrink-0"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        item.favorite ? 'fill-amber-400 text-amber-500' : ''
                      }`}
                    />
                  </button>
                </div>

                <h2 className="mt-2.5 font-display text-lg font-semibold text-slate-900 leading-snug">
                  <button
                    type="button"
                    onClick={() => setActiveContent(item)}
                    className="text-left hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    {item.title}
                  </button>
                </h2>

                <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {item.updatedAt}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveContent(item)}
                    className="px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Görüntüle
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    aria-label="İçeriği kopyala"
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label="İçeriği düzenle"
                    className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteContent(item.id)}
                    aria-label="İçeriği sil"
                    className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Reader Modal */}
      {activeContent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">
                  <span>{activeContent.subject}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{activeContent.grade}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700">{activeContent.type}</span>
                </div>
                <h2
                  id="reader-modal-title"
                  className="mt-1 font-display text-xl font-semibold text-slate-900"
                >
                  {activeContent.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveContent(null)}
                aria-label="Kapat"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <p className="text-sm font-medium text-slate-700">{activeContent.summary}</p>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {activeContent.body}
              </div>
              {activeContent.resourceUrl && (
                <a
                  href={activeContent.resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>Harici Kaynağı Aç</span>
                </a>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                Son güncelleme: {activeContent.updatedAt}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(activeContent)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  {copiedId === activeContent.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Metni Kopyala</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(activeContent)}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Düzenle
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Content Modal */}
      {isFormOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="content-form-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2
                id="content-form-title"
                className="font-display text-lg font-semibold text-slate-900"
              >
                {editingItem ? 'İçeriği Düzenle' : 'Yeni Ders İçeriği'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="Kapat"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  İçerik Başlığı
                </label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="Örn. Basit Makineler Etkinlik Kağıdı"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Ders</label>
                  <input
                    type="text"
                    required
                    value={formState.subject}
                    onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Sınıf</label>
                  <input
                    type="text"
                    required
                    value={formState.grade}
                    onChange={(e) => setFormState({ ...formState, grade: e.target.value })}
                    placeholder="8. Sınıf"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tür</label>
                  <select
                    value={formState.type}
                    onChange={(e) =>
                      setFormState({ ...formState, type: e.target.value as ContentType })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    {CONTENT_TYPES.filter((t) => t !== 'Tümü').map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kısa Özet
                </label>
                <input
                  type="text"
                  required
                  value={formState.summary}
                  onChange={(e) => setFormState({ ...formState, summary: e.target.value })}
                  placeholder="Kart üzerinde görünecek 1-2 cümlelik özet"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  İçerik Metni / Ders Notları
                </label>
                <textarea
                  rows={6}
                  required
                  value={formState.body}
                  onChange={(e) => setFormState({ ...formState, body: e.target.value })}
                  placeholder="Ders akışı, sorular veya konu özetini yazın..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kaynak Bağlantısı (İsteğe bağlı)
                </label>
                <input
                  type="url"
                  value={formState.resourceUrl}
                  onChange={(e) =>
                    setFormState({ ...formState, resourceUrl: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  {editingItem ? 'Güncelle' : 'İçeriği Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
