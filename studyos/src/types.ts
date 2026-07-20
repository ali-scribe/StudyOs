export type Subject = 'CS301' | 'CS301P' | 'CS401' | 'CS401P' | 'CS504' | 'CS610' | 'CS610P' | 'MGT501';

export type ModuleStatus = 'Pending' | 'In Progress' | 'Completed';

export interface Module {
  id: string;
  subject: Subject;
  title: string;
  description: string;
  status: ModuleStatus;
  moduleNumber: number;
}

export type AssessmentType = 'Quiz' | 'Assignment' | 'GDB';

export interface Assessment {
  id: string;
  title: string;
  type: AssessmentType;
  dueDate: string; // ISO string
  description: string;
  relatedModuleIds: string[];
  requiredConcepts: string[];
}

export type ResourceCategory = 'Highlighted Handouts' | 'Past Papers' | 'Short Notes' | 'Midterm Preparation' | 'Final Term Preparation';

export interface Resource {
  id: string;
  subject: Subject;
  category: ResourceCategory;
  label: string;
  driveLink: string;
  isLocal?: boolean;
}

export interface StudySession {
  date: string; // YYYY-MM-DD
  hours: number;
}

export interface AppState {
  modules: Module[];
  assessments: Assessment[];
  resources: Resource[];
  remindersEnabled: boolean;
  theme?: 'light' | 'dark';
  studyHistory?: StudySession[];
}
