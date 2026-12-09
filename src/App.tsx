import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { AnnualPlansView } from './components/AnnualPlansView';
import { GamesView } from './components/GamesView';
import { StudentsView } from './components/StudentsView';
import { ContentsView } from './components/ContentsView';
import { ShareModal } from './components/ShareModal';
import { INITIAL_STORE, loadStore, saveStore } from './data/seedData';
import {
  AnnualPlanItem,
  AttendanceStatus,
  ClassroomStore,
  ContentItem,
  MenuTab,
  Student,
} from './types';

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<MenuTab>('plans');
  const [store, setStore] = useState<ClassroomStore>(() => loadStore());
  const [isShareOpen, setIsShareOpen] = useState(false);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  const handleAddPlan = (plan: Omit<AnnualPlanItem, 'id'>) => {
    setStore((prev) => ({
      ...prev,
      plans: [{ ...plan, id: createId('plan') }, ...prev.plans],
    }));
  };

  const handleUpdatePlan = (updated: AnnualPlanItem) => {
    setStore((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === updated.id ? updated : p)),
    }));
  };

  const handleDeletePlan = (id: string) => {
    setStore((prev) => ({
      ...prev,
      plans: prev.plans.filter((p) => p.id !== id),
    }));
  };

  const handleAddClass = (className: string) => {
    setStore((prev) => {
      if (prev.classes.includes(className)) return prev;
      return { ...prev, classes: [...prev.classes, className] };
    });
  };

  const handleAddStudent = (student: Omit<Student, 'id'>) => {
    setStore((prev) => ({
      ...prev,
      students: [...prev.students, { ...student, id: createId('stu') }],
    }));
  };

  const handleUpdateStudent = (updated: Student) => {
    setStore((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === updated.id ? updated : s)),
    }));
  };

  const handleDeleteStudent = (id: string) => {
    setStore((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
    }));
  };

  const handleSetAttendance = (
    date: string,
    studentId: string,
    status: AttendanceStatus
  ) => {
    setStore((prev) => ({
      ...prev,
      attendance: {
        ...prev.attendance,
        [date]: {
          ...(prev.attendance[date] || {}),
          [studentId]: status,
        },
      },
    }));
  };

  const handleMarkAllPresent = (date: string, studentIds: string[]) => {
    setStore((prev) => {
      const nextDateMap = { ...(prev.attendance[date] || {}) };
      for (const id of studentIds) {
        nextDateMap[id] = 'var';
      }
      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          [date]: nextDateMap,
        },
      };
    });
  };

  const handleAddContent = (item: Omit<ContentItem, 'id' | 'updatedAt'>) => {
    setStore((prev) => ({
      ...prev,
      contents: [
        {
          ...item,
          id: createId('cnt'),
          updatedAt: new Date().toISOString().split('T')[0],
        },
        ...prev.contents,
      ],
    }));
  };

  const handleUpdateContent = (updated: ContentItem) => {
    setStore((prev) => ({
      ...prev,
      contents: prev.contents.map((c) => (c.id === updated.id ? updated : c)),
    }));
  };

  const handleDeleteContent = (id: string) => {
    setStore((prev) => ({
      ...prev,
      contents: prev.contents.filter((c) => c.id !== id),
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenShare={() => setIsShareOpen(true)}
      />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12">
        {activeTab === 'plans' && (
          <AnnualPlansView
            plans={store.plans}
            onAddPlan={handleAddPlan}
            onUpdatePlan={handleUpdatePlan}
            onDeletePlan={handleDeletePlan}
          />
        )}
        {activeTab === 'games' && (
          <GamesView classes={store.classes} students={store.students} />
        )}
        {activeTab === 'students' && (
          <StudentsView
            classes={store.classes}
            students={store.students}
            attendance={store.attendance}
            onAddClass={handleAddClass}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onSetAttendance={handleSetAttendance}
            onMarkAllPresent={handleMarkAllPresent}
          />
        )}
        {activeTab === 'contents' && (
          <ContentsView
            contents={store.contents}
            onAddContent={handleAddContent}
            onUpdateContent={handleUpdateContent}
            onDeleteContent={handleDeleteContent}
          />
        )}
      </main>

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        store={store}
        onImportStore={(nextStore) => setStore(nextStore)}
        onResetStore={() => setStore(INITIAL_STORE)}
      />
    </div>
  );
}
