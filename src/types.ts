export type MenuTab = 'plans' | 'games' | 'students' | 'contents';

export type PlanStatus = 'planlandi' | 'isleniyor' | 'tamamlandi';

export interface AnnualPlanItem {
  id: string;
  subject: string;
  grade: string;
  month: string;
  weekRange: string;
  unitTitle: string;
  objectiveCode: string;
  objectiveText: string;
  hours: number;
  status: PlanStatus;
  notes?: string;
}

export interface Student {
  id: string;
  number: string;
  fullName: string;
  className: string;
  homeworkScore: number;
  participationScore: number;
  notes: string;
}

export type AttendanceStatus = 'var' | 'yok' | 'izinli' | 'gec';

export interface AttendanceByDate {
  [date: string]: {
    [studentId: string]: AttendanceStatus;
  };
}

export type ContentType = 'Ders Notu' | 'Çalışma Kağıdı' | 'Sunum' | 'Kaynak Bağlantısı';

export interface ContentItem {
  id: string;
  title: string;
  subject: string;
  grade: string;
  type: ContentType;
  summary: string;
  body: string;
  resourceUrl?: string;
  favorite: boolean;
  updatedAt: string;
}

export interface ClassroomStore {
  plans: AnnualPlanItem[];
  students: Student[];
  attendance: AttendanceByDate;
  contents: ContentItem[];
  classes: string[];
}
