export type MethodologyType = 'scrum' | 'kanban' | 'waterfall' | 'custom';

export type AssignmentPolicyType = 'leader_only' | 'self_selection';

export interface ScrumRoles {
  productOwner: string;
  scrumMaster: string;
  developers: string[];
}

export interface Project {
  id: string;
  name: string;
  methodology: MethodologyType;
  customMethodologyName?: string;
  assignmentPolicy: AssignmentPolicyType;
  columns: string[];
  sprintsEnabled: boolean;
  roles: string[]; // Scrum roles or custom roles
  scrumConfig?: ScrumRoles;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: string; // matches columns
  assignee?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  sprintId?: string; // Scrum only
  createdBy: string;
}

export interface Sprint {
  id: string;
  name: string;
  status: 'planning' | 'active' | 'completed';
  startDate?: string;
  endDate?: string;
}

export interface DailyStandupLog {
  id: string;
  memberName: string;
  yesterday: string;
  today: string;
  blockers: string;
  timestamp: string;
}

export const PREDEFINED_METHODOLOGIES = [
  {
    id: 'scrum' as MethodologyType,
    name: 'Scrum',
    description: 'Kısa döngüler (Sprintler) halinde çalışan, sürekli geri bildirim ve gelişim odaklı çevik (Agile) çerçeve.',
    columns: ['Backlog', 'To Do', 'In Progress', 'Code Review', 'Done'],
    sprintsEnabled: true,
    roles: ['Product Owner', 'Scrum Master', 'Developer'],
  },
  {
    id: 'kanban' as MethodologyType,
    name: 'Kanban',
    description: 'Görsel kartlar aracılığıyla iş akışını yöneten, WIP (Devam Eden İş) sınırları ile verimlilik odaklı çevik yöntem.',
    columns: ['Backlog', 'Selected for Development', 'In Progress', 'Done'],
    sprintsEnabled: false,
    roles: ['Team Member', 'Project Manager'],
  },
  {
    id: 'waterfall' as MethodologyType,
    name: 'Waterfall (Şelale)',
    description: 'Aşamaların (Analiz, Tasarım, Geliştirme, Test, Dağıtım) ardışık ve katı bir şekilde ilerlediği geleneksel yönetim biçimi.',
    columns: ['Requirements', 'Design', 'Implementation', 'Verification', 'Maintenance'],
    sprintsEnabled: false,
    roles: ['Project Manager', 'Business Analyst', 'Developer', 'QA Engineer'],
  },
];

// Initial mock data to showcase on first load or after wizard completion
export const MOCK_PROJECTS: Project[] = [
  {
    id: '1',
    name: 'Mars Seyahati Mobil Uygulaması',
    methodology: 'scrum',
    assignmentPolicy: 'self_selection',
    columns: ['Backlog', 'To Do', 'In Progress', 'Code Review', 'Done'],
    sprintsEnabled: true,
    roles: ['Product Owner', 'Scrum Master', 'Developer'],
    scrumConfig: {
      productOwner: 'Ahmet Yılmaz (Proje Sahibi)',
      scrumMaster: 'Büşra Öz (Scrum Master)',
      developers: ['Can Demir', 'Elif Kaya', 'Burak Tan'],
    },
  },
];

export const MOCK_SPRINTS: Sprint[] = [
  { id: 's1', name: 'Sprint 1: Arayüz ve Navigasyon', status: 'active', startDate: '2026-07-01', endDate: '2026-07-14' },
  { id: 's2', name: 'Sprint 2: Firebase Entegrasyonu', status: 'planning' },
];

export const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Giriş ekranının tasarlanması',
    description: 'Kullanıcıların e-posta ve şifre ile giriş yapabileceği şık bir ekran tasarlanacak.',
    status: 'In Progress',
    assignee: 'Can Demir',
    priority: 'high',
    sprintId: 's1',
    createdBy: 'Büşra Öz (Scrum Master)',
  },
  {
    id: 't2',
    title: 'Scrum panosu arayüz kodlaması',
    description: 'Görevlerin durumlarına göre listelendiği Scrum Board görünümü kodlanacak.',
    status: 'To Do',
    priority: 'critical',
    sprintId: 's1',
    createdBy: 'Büşra Öz (Scrum Master)',
  },
  {
    id: 't3',
    title: 'Tema desteğinin eklenmesi',
    description: 'Koyu ve açık mod renk paletlerinin sisteme tanımlanması.',
    status: 'Done',
    assignee: 'Elif Kaya',
    priority: 'medium',
    sprintId: 's1',
    createdBy: 'Ahmet Yılmaz (Proje Sahibi)',
  },
  {
    id: 't4',
    title: 'Bildirim servisinin ayarlanması',
    description: 'Push notification entegrasyonu yapılacak.',
    status: 'Backlog',
    priority: 'low',
    createdBy: 'Ahmet Yılmaz (Proje Sahibi)',
  },
];

export const MOCK_STANDUPS: DailyStandupLog[] = [
  {
    id: 'st1',
    memberName: 'Can Demir',
    yesterday: 'Giriş ekranı tasarımına başladım ve renk paletini bağladım.',
    today: 'Giriş formu doğrulamalarını (validation) yazacağım.',
    blockers: 'Yok',
    timestamp: '13:02',
  },
  {
    id: 'st2',
    memberName: 'Elif Kaya',
    yesterday: 'Tema desteğini tamamladım ve testleri gerçekleştirdim.',
    today: 'Profil ekranının bileşenlerini yazmaya başlayacağım.',
    blockers: 'Tasarım şablonu henüz netleşmedi, tasarım ekibini bekliyorum.',
    timestamp: '11:15',
  },
];
