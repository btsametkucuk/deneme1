import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Printer,
  CheckCircle2,
  Clock,
  CircleDashed,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { AnnualPlanItem, PlanStatus } from '../types';

interface AnnualPlansViewProps {
  plans: AnnualPlanItem[];
  onAddPlan: (plan: Omit<AnnualPlanItem, 'id'>) => void;
  onUpdatePlan: (plan: AnnualPlanItem) => void;
  onDeletePlan: (id: string) => void;
}

const GRADES = ['Tümü', '5. Sınıf', '6. Sınıf', '7. Sınıf', '8. Sınıf'];
const MONTHS = [
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
];

const STATUS_META: Record<
  PlanStatus,
  { label: string; colorClass: string; Icon: typeof CheckCircle2 }
> = {
  tamamlandi: {
    label: 'Tamamlandı',
    colorClass: 'text-emerald-700',
    Icon: CheckCircle2,
  },
  isleniyor: {
    label: 'İşleniyor',
    colorClass: 'text-amber-700',
    Icon: Clock,
  },
  planlandi: {
    label: 'Planlandı',
    colorClass: 'text-slate-600',
    Icon: CircleDashed,
  },
};

const EMPTY_FORM: Omit<AnnualPlanItem, 'id'> = {
  subject: 'Fen Bilimleri',
  grade: '8. Sınıf',
  month: 'Aralık',
  weekRange: '14. Hafta',
  unitTitle: '',
  objectiveCode: '',
  objectiveText: '',
  hours: 4,
  status: 'planlandi',
  notes: '',
};

export function AnnualPlansView({
  plans,
  onAddPlan,
  onUpdatePlan,
  onDeletePlan,
}: AnnualPlansViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('Tümü');
  const [selectedSubject, setSelectedSubject] = useState('Tümü');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<AnnualPlanItem | null>(null);
  const [formState, setFormState] = useState<Omit<AnnualPlanItem, 'id'>>(EMPTY_FORM);

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(plans.map((p) => p.subject))).sort((a, b) =>
      a.localeCompare(b, 'tr')
    );
    return ['Tümü', ...unique];
  }, [plans]);

  const filteredPlans = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    return plans.filter((plan) => {
      if (selectedGrade !== 'Tümü' && plan.grade !== selectedGrade) return false;
      if (selectedSubject !== 'Tümü' && plan.subject !== selectedSubject) return false;
      if (!q) return true;
      return (
        plan.unitTitle.toLocaleLowerCase('tr').includes(q) ||
        plan.objectiveCode.toLocaleLowerCase('tr').includes(q) ||
        plan.objectiveText.toLocaleLowerCase('tr').includes(q) ||
        plan.subject.toLocaleLowerCase('tr').includes(q)
      );
    });
  }, [plans, searchQuery, selectedGrade, selectedSubject]);

  const metrics = useMemo(() => {
    const total = filteredPlans.length;
    const completed = filteredPlans.filter((p) => p.status === 'tamamlandi').length;
    const inProgress = filteredPlans.filter((p) => p.status === 'isleniyor').length;
    const totalHours = filteredPlans.reduce((acc, p) => acc + p.hours, 0);
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, totalHours, completionRate };
  }, [filteredPlans]);

  const openCreateModal = () => {
    setEditingPlan(null);
    setFormState(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (plan: AnnualPlanItem) => {
    setEditingPlan(plan);
    setFormState({
      subject: plan.subject,
      grade: plan.grade,
      month: plan.month,
      weekRange: plan.weekRange,
      unitTitle: plan.unitTitle,
      objectiveCode: plan.objectiveCode,
      objectiveText: plan.objectiveText,
      hours: plan.hours,
      status: plan.status,
      notes: plan.notes ?? '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.unitTitle.trim() || !formState.objectiveText.trim()) return;
    if (editingPlan) {
      onUpdatePlan({ ...formState, id: editingPlan.id });
    } else {
      onAddPlan(formState);
    }
    setIsModalOpen(false);
  };

  const handleStatusCycle = (plan: AnnualPlanItem, nextStatus: PlanStatus) => {
    onUpdatePlan({ ...plan, status: nextStatus });
  };

  return (
    <section aria-labelledby="plans-heading" className="space-y-6">
      {/* Page Title & Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            id="plans-heading"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
          >
            Yıllık Planlar
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ünite, kazanım ve haftalık ders saati dağılımlarını tek tabloda takip edin.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Planı Yazdır</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Yeni Plan Ekle</span>
          </button>
        </div>
      </div>

      {/* Summary Metric Grid (Single elevation, hairline dividers, tabular numerals) */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Listelenen Kazanım</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {metrics.total}
          </div>
          <div className="mt-1 text-xs text-slate-500">Seçili filtre kapsamı</div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Tamamlanan</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {metrics.completed} <span className="text-sm font-normal text-slate-500">/ %{metrics.completionRate}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">İşlenen kazanım oranı</div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Devam Eden</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
            {metrics.inProgress}
          </div>
          <div className="mt-1 text-xs text-slate-500">Aktif haftalık ünite</div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Planlanan Ders Saati</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {metrics.totalHours} saat
          </div>
          <div className="mt-1 text-xs text-slate-500">Toplam ders yükü</div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {GRADES.map((grade) => {
            const active = selectedGrade === grade;
            return (
              <button
                key={grade}
                type="button"
                onClick={() => setSelectedGrade(grade)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {grade}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            aria-label="Branş Filtrele"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600"
          >
            {subjects.map((subj) => (
              <option key={subj} value={subj}>
                {subj === 'Tümü' ? 'Tüm Dersler' : subj}
              </option>
            ))}
          </select>

          <div className="relative min-w-[240px]">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ünite, kazanım kodu veya ders ara..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Annual Plan Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredPlans.length === 0 ? (
          <div className="p-12 text-center">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Eşleşen yıllık plan kaydı bulunamadı
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Filtreleri temizleyebilir veya yeni bir kazanım satırı ekleyebilirsiniz.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>İlk Plan Satırını Ekle</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4 whitespace-nowrap">Dönem</th>
                  <th className="py-3 px-4 whitespace-nowrap">Ders ve Sınıf</th>
                  <th className="py-3 px-4">Ünite ve Kazanım</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Süre</th>
                  <th className="py-3 px-4 whitespace-nowrap">Durum</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap no-print">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredPlans.map((plan) => {
                  const statusMeta = STATUS_META[plan.status];
                  const StatusIcon = statusMeta.Icon;
                  return (
                    <tr
                      key={plan.id}
                      className="hover:bg-slate-50/80 transition-colors align-top"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-900">{plan.month}</div>
                        <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          {plan.weekRange}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-900">{plan.subject}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{plan.grade}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-xl">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-medium text-slate-900 text-sm">
                            {plan.unitTitle}
                          </span>
                          {plan.objectiveCode && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-xs text-slate-600 tabular-nums">
                                {plan.objectiveCode}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {plan.objectiveText}
                        </p>
                        {plan.notes && (
                          <p className="mt-1 text-xs text-slate-500">
                            Not: {plan.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono tabular-nums text-slate-700">
                        {plan.hours} sa
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <StatusIcon
                            className={`w-4 h-4 shrink-0 ${statusMeta.colorClass}`}
                            aria-hidden="true"
                          />
                          <select
                            aria-label={`${plan.unitTitle} durumu`}
                            value={plan.status}
                            onChange={(e) =>
                              handleStatusCycle(plan, e.target.value as PlanStatus)
                            }
                            className={`text-xs font-medium bg-transparent border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-blue-600 cursor-pointer ${statusMeta.colorClass}`}
                          >
                            <option value="planlandi">Planlandı</option>
                            <option value="isleniyor">İşleniyor</option>
                            <option value="tamamlandi">Tamamlandı</option>
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap no-print">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(plan)}
                            aria-label="Planı düzenle"
                            className="p-2 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeletePlan(plan.id)}
                            aria-label="Planı sil"
                            className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Plan Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2 id="plan-modal-title" className="font-display text-lg font-semibold text-slate-900">
                {editingPlan ? 'Yıllık Plan Satırını Düzenle' : 'Yeni Yıllık Plan Satırı'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Kapat"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Ders Adı
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.subject}
                    onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                    placeholder="Örn. Fen Bilimleri"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sınıf Düzeyi
                  </label>
                  <select
                    value={formState.grade}
                    onChange={(e) => setFormState({ ...formState, grade: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    {GRADES.filter((g) => g !== 'Tümü').map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Ay</label>
                  <select
                    value={formState.month}
                    onChange={(e) => setFormState({ ...formState, month: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hafta Aralığı
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.weekRange}
                    onChange={(e) => setFormState({ ...formState, weekRange: e.target.value })}
                    placeholder="Örn. 13. - 14. Hafta"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Ders Saati
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    required
                    value={formState.hours}
                    onChange={(e) =>
                      setFormState({ ...formState, hours: Number(e.target.value) || 1 })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Ünite Başlığı
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.unitTitle}
                    onChange={(e) => setFormState({ ...formState, unitTitle: e.target.value })}
                    placeholder="Örn. Madde ve Endüstri"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Kazanım Kodu
                  </label>
                  <input
                    type="text"
                    value={formState.objectiveCode}
                    onChange={(e) =>
                      setFormState({ ...formState, objectiveCode: e.target.value })
                    }
                    placeholder="F.8.4.1.1"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kazanım Açıklaması
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.objectiveText}
                  onChange={(e) =>
                    setFormState({ ...formState, objectiveText: e.target.value })
                  }
                  placeholder="Kazanım hedefini ve ders içi kapsamını yazın..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    İşlenme Durumu
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({ ...formState, status: e.target.value as PlanStatus })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="planlandi">Planlandı</option>
                    <option value="isleniyor">İşleniyor</option>
                    <option value="tamamlandi">Tamamlandı</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Yöntem / Materyal Notu
                  </label>
                  <input
                    type="text"
                    value={formState.notes}
                    onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                    placeholder="Örn. Deney düzeneği hazırlanacak"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  {editingPlan ? 'Değişiklikleri Kaydet' : 'Plana Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
