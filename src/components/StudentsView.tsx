import { useMemo, useState } from 'react';
import {
  Check,
  X as XIcon,
  FileText,
  Clock,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  CheckCheck,
  FolderPlus,
} from 'lucide-react';
import { AttendanceByDate, AttendanceStatus, Student } from '../types';
import { TODAY_ISO } from '../data/seedData';

interface StudentsViewProps {
  classes: string[];
  students: Student[];
  attendance: AttendanceByDate;
  onAddClass: (className: string) => void;
  onAddStudent: (student: Omit<Student, 'id'>) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onSetAttendance: (date: string, studentId: string, status: AttendanceStatus) => void;
  onMarkAllPresent: (date: string, studentIds: string[]) => void;
}

const ATTENDANCE_OPTIONS: {
  value: AttendanceStatus;
  label: string;
  activeClass: string;
  Icon: typeof Check;
}[] = [
  {
    value: 'var',
    label: 'Var',
    activeClass: 'bg-emerald-700 text-white border-emerald-700',
    Icon: Check,
  },
  {
    value: 'yok',
    label: 'Yok',
    activeClass: 'bg-red-700 text-white border-red-700',
    Icon: XIcon,
  },
  {
    value: 'izinli',
    label: 'İzinli',
    activeClass: 'bg-blue-700 text-white border-blue-700',
    Icon: FileText,
  },
  {
    value: 'gec',
    label: 'Geç',
    activeClass: 'bg-amber-600 text-white border-amber-600',
    Icon: Clock,
  },
];

export function StudentsView({
  classes,
  students,
  attendance,
  onAddClass,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onSetAttendance,
  onMarkAllPresent,
}: StudentsViewProps) {
  const [subTab, setSubTab] = useState<'attendance' | 'tracking'>('attendance');
  const [selectedClass, setSelectedClass] = useState<string>(classes[0] || '8-A');
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_ISO);
  const [searchQuery, setSearchQuery] = useState('');

  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentForm, setStudentForm] = useState<Omit<Student, 'id'>>({
    number: '',
    fullName: '',
    className: classes[0] || '8-A',
    homeworkScore: 85,
    participationScore: 85,
    notes: '',
  });

  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');

  const classStudents = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    return students
      .filter((s) => s.className === selectedClass)
      .filter((s) => {
        if (!q) return true;
        return (
          s.fullName.toLocaleLowerCase('tr').includes(q) ||
          s.number.toLocaleLowerCase('tr').includes(q)
        );
      })
      .sort((a, b) => Number(a.number) - Number(b.number));
  }, [students, selectedClass, searchQuery]);

  const dailyRecords = attendance[selectedDate] || {};

  const dailySummary = useMemo(() => {
    let varCount = 0;
    let yokCount = 0;
    let izinliCount = 0;
    let gecCount = 0;
    let unmarked = 0;
    for (const s of classStudents) {
      const status = dailyRecords[s.id];
      if (status === 'var') varCount++;
      else if (status === 'yok') yokCount++;
      else if (status === 'izinli') izinliCount++;
      else if (status === 'gec') gecCount++;
      else unmarked++;
    }
    return { varCount, yokCount, izinliCount, gecCount, unmarked };
  }, [classStudents, dailyRecords]);

  const studentAttendanceStats = useMemo(() => {
    const allDates = Object.keys(attendance);
    const map: Record<string, { present: number; absent: number; total: number; rate: number }> =
      {};
    for (const student of students) {
      let present = 0;
      let absent = 0;
      let total = 0;
      for (const date of allDates) {
        const status = attendance[date]?.[student.id];
        if (!status) continue;
        total++;
        if (status === 'yok') {
          absent++;
        } else {
          present++;
        }
      }
      const rate = total > 0 ? Math.round((present / total) * 100) : 100;
      map[student.id] = { present, absent, total, rate };
    }
    return map;
  }, [students, attendance]);

  const openCreateStudent = () => {
    setEditingStudent(null);
    setStudentForm({
      number: '',
      fullName: '',
      className: selectedClass,
      homeworkScore: 85,
      participationScore: 85,
      notes: '',
    });
    setIsStudentModalOpen(true);
  };

  const openEditStudent = (student: Student) => {
    setEditingStudent(student);
    setStudentForm({
      number: student.number,
      fullName: student.fullName,
      className: student.className,
      homeworkScore: student.homeworkScore,
      participationScore: student.participationScore,
      notes: student.notes,
    });
    setIsStudentModalOpen(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.fullName.trim() || !studentForm.number.trim()) return;
    if (editingStudent) {
      onUpdateStudent({ ...studentForm, id: editingStudent.id });
    } else {
      onAddStudent(studentForm);
    }
    setIsStudentModalOpen(false);
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newClassName.trim().toUpperCase();
    if (!cleaned) return;
    onAddClass(cleaned);
    setSelectedClass(cleaned);
    setNewClassName('');
    setIsClassModalOpen(false);
  };

  return (
    <section aria-labelledby="students-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            id="students-heading"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
          >
            Öğrenci Takibi ve Devamsızlık
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Günlük yoklama alın, devamsızlık istatistiklerini izleyin ve öğrenci gelişim notlarını kaydedin.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsClassModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" aria-hidden="true" />
            <span>Şube Ekle</span>
          </button>
          <button
            type="button"
            onClick={openCreateStudent}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Öğrenci Ekle</span>
          </button>
        </div>
      </div>

      {/* Mode Switch + Class Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Sub-view segmented control */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubTab('attendance')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'attendance'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Günlük Yoklama
            </button>
            <button
              type="button"
              onClick={() => setSubTab('tracking')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'tracking'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Öğrenci Gelişimi
            </button>
          </div>

          {/* Class selector */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {classes.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedClass === cls
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {subTab === 'attendance' && (
            <input
              type="date"
              aria-label="Yoklama Tarihi"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
            />
          )}
          <div className="relative min-w-[220px]">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Öğrenci adı veya no ara..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Attendance View */}
      {subTab === 'attendance' ? (
        <div className="space-y-4">
          {/* Daily Summary Bar */}
          <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="p-4">
              <div className="text-xs font-medium text-slate-500">Mevcut (Var)</div>
              <div className="mt-1.5 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                {dailySummary.varCount}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs font-medium text-slate-500">Devamsız (Yok)</div>
              <div className="mt-1.5 font-mono text-2xl font-semibold text-red-700 tabular-nums">
                {dailySummary.yokCount}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs font-medium text-slate-500">İzinli / Raporlu</div>
              <div className="mt-1.5 font-mono text-2xl font-semibold text-blue-700 tabular-nums">
                {dailySummary.izinliCount}
              </div>
            </div>
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-slate-500">Geç Kalan</div>
                <div className="mt-1.5 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
                  {dailySummary.gecCount}
                </div>
              </div>
              {classStudents.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onMarkAllPresent(
                      selectedDate,
                      classStudents.map((s) => s.id)
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Tümünü Var İşaretle</span>
                </button>
              )}
            </div>
          </div>

          {/* Attendance Roster */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {classStudents.length === 0 ? (
              <div className="p-12 text-center">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {selectedClass} şubesinde kayıtlı öğrenci bulunmuyor
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Yoklama alabilmek için şubeye ilk öğrenciyi ekleyin.
                </p>
                <button
                  type="button"
                  onClick={openCreateStudent}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Öğrenci Ekle</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {classStudents.map((student) => {
                  const currentStatus = dailyRecords[student.id];
                  const stats = studentAttendanceStats[student.id];
                  return (
                    <div
                      key={student.id}
                      className="px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums w-10 shrink-0">
                          #{student.number}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 truncate">
                            {student.fullName}
                          </div>
                          <div className="text-xs text-slate-500 font-mono tabular-nums">
                            {student.className} · Devam: %{stats?.rate ?? 100} ({stats?.absent ?? 0} gün yok)
                          </div>
                        </div>
                      </div>

                      <div
                        role="group"
                        aria-label={`${student.fullName} yoklama durumu`}
                        className="flex flex-wrap items-center gap-2 shrink-0"
                      >
                        {ATTENDANCE_OPTIONS.map((opt) => {
                          const Icon = opt.Icon;
                          const isSelected = currentStatus === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                onSetAttendance(selectedDate, student.id, opt.value)
                              }
                              aria-pressed={isSelected}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                isSelected
                                  ? opt.activeClass
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Student Tracking & Grades Table */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {classStudents.length === 0 ? (
            <div className="p-12 text-center">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Bu şubede öğrenci kaydı yok
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Öğrenci ekleyerek ödev, katılım ve devamsızlık takibini başlatabilirsiniz.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-4 whitespace-nowrap">No</th>
                    <th className="py-3 px-4 whitespace-nowrap">Öğrenci Adı</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Devam Oranı</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Devamsızlık</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Ödev</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Katılım</th>
                    <th className="py-3 px-4">Öğretmen Gözlem Notu</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {classStudents.map((student) => {
                    const stats = studentAttendanceStats[student.id];
                    const rate = stats?.rate ?? 100;
                    return (
                      <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {student.number}
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                          {student.fullName}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap font-medium ${
                            rate < 80 ? 'text-red-700' : 'text-emerald-700'
                          }`}
                        >
                          %{rate}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                          {stats?.absent ?? 0} gün
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                          {student.homeworkScore}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                          {student.participationScore}
                        </td>
                        <td className="py-3 px-4 text-slate-600 max-w-md">
                          {student.notes || '—'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditStudent(student)}
                              aria-label="Öğrenciyi düzenle"
                              className="p-2 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteStudent(student.id)}
                              aria-label="Öğrenciyi sil"
                              className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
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
      )}

      {/* Add / Edit Student Modal */}
      {isStudentModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2
                id="student-modal-title"
                className="font-display text-lg font-semibold text-slate-900"
              >
                {editingStudent ? 'Öğrenci Bilgilerini Güncelle' : 'Yeni Öğrenci Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setIsStudentModalOpen(false)}
                aria-label="Kapat"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Okul No
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.number}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, number: e.target.value })
                    }
                    placeholder="142"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Ad Soyad
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.fullName}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, fullName: e.target.value })
                    }
                    placeholder="Örn. Deniz Karahan"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Şube</label>
                  <select
                    value={studentForm.className}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, className: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    {classes.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Ödev Puanı
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={studentForm.homeworkScore}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        homeworkScore: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Katılım Puanı
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={studentForm.participationScore}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        participationScore: Math.min(
                          100,
                          Math.max(0, Number(e.target.value) || 0)
                        ),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Öğretmen Gözlem Notu
                </label>
                <textarea
                  rows={3}
                  value={studentForm.notes}
                  onChange={(e) =>
                    setStudentForm({ ...studentForm, notes: e.target.value })
                  }
                  placeholder="Öğrencinin ders içi performansı ve veli görüşme notları..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsStudentModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  {editingStudent ? 'Güncelle' : 'Öğrenciyi Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Class Modal */}
      {isClassModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="class-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2
                id="class-modal-title"
                className="font-display text-lg font-semibold text-slate-900"
              >
                Yeni Şube Oluştur
              </h2>
              <button
                type="button"
                onClick={() => setIsClassModalOpen(false)}
                aria-label="Kapat"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddClass} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Şube Adı
                </label>
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Örn. 7-C"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsClassModalOpen(false)}
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
