export type NavSection =
  | 'home'
  | 'profile'
  | 'explore'
  | 'admission-lab'
  | 'journal'
  | 'support';

export type VerificationStatus = 'Chính thức' | 'Tham khảo' | 'Minh họa';

export type ProductTourStatus = 'unseen' | 'in_progress' | 'completed' | 'skipped';

export type AdmissionMethodType =
  | 'THPT'
  | 'HOC_BA'
  | 'DGNL'
  | 'KET_HOP_IELTS';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  isDemoPreset?: boolean;
}

export interface SurveyAnswers {
  favoriteActivities: string[];
  learningStyle: string;
  coreStrength: string;
  workEnvironment: string;
  priorityFactor: string;
}

export interface SurveyResult {
  completedAt: string;
  answers: SurveyAnswers;
  suggestedGroups: {
    groupName: string;
    reason: string;
    skillsToDevelop: string[];
    recommendedMajorIds: string[];
  }[];
}

export interface StudentProfile {
  fullName: string;
  grade: string;
  gpa10: number;
  gpa11: number;
  gpa12: number;
  estimatedExamScore: number; // thang 30
  estimatedDgnlScore: number; // thang 1200
  ieltsScore: number;
  strongSubjects: string[];
  interests: string[];
  skills: string[];
  careerDirection: string;
  financialCondition:
    | 'Công lập tiêu chuẩn (25–45 triệu/năm)'
    | 'Trung bình – Khá (45–75 triệu/năm)'
    | 'Chất lượng cao / Quốc tế (75–130+ triệu/năm)';
  preferredRegion: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam' | 'Linh hoạt toàn quốc';
  surveyResult: SurveyResult | null;
  updatedAt: string;
}

export interface CareerNode {
  id: string;
  title: string;
  stage: 'Ngành học' | 'Hướng đi cốt lõi' | 'Vị trí chuyên sâu';
  parentId: string | null;
  summary: string;
  dailyTasks: string[];
  requiredSkills: string[];
  workEnvironment: string;
}

export interface MajorProgram {
  id: string;
  name: string;
  group: 'Công nghệ & Kỹ thuật' | 'Kinh tế & Quản trị' | 'Ngôn ngữ & Truyền thông' | 'Khoa học Xã hội & Sức khỏe';
  subjectCombos: string[];
  relatedSubjects: string[];
  regions: ('Miền Bắc' | 'Miền Trung' | 'Miền Nam')[];
  studyCondition:
    | 'Công lập tiêu chuẩn (25–45 triệu/năm)'
    | 'Trung bình – Khá (45–75 triệu/năm)'
    | 'Chất lượng cao / Quốc tế (75–130+ triệu/năm)';
  intro: string;
  typicalSubjects: string[];
  requiredSkills: string[];
  postGradJobs: string[];
  workFields: string[];
  careerOutlook: string;
  careerPathway: CareerNode[];
}

export interface AdmissionOffering {
  id: string;
  universityId: string;
  universityName: string;
  universityShort: string;
  region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam';
  majorId: string;
  majorName: string;
  method: AdmissionMethodType;
  methodLabel: string;
  admissionYear: number;
  scaleMax: number;
  conversionFormulaText: string;
  conditions: string[];
  minIeltsRequired?: number;
  historicalCutoffs: {
    year: number;
    cutoff: number;
    status: VerificationStatus;
  }[];
  referenceCutoff2025: number;
  competitivenessLevel: 'Rất cao' | 'Cao' | 'Trung bình' | 'Ổn định';
  verificationStatus: VerificationStatus;
  sourceName: string;
  sourceUrl: string;
  lastUpdated: string;
}

export interface AdmissionScenario {
  id: string;
  name: string;
  createdAt: string;
  examScore: number;
  gpaAverage: number;
  dgnlScore: number;
  ieltsScore: number;
  selectedMethod: AdmissionMethodType;
  selectedMajorId: string;
  notes: string;
}

export interface WishItem {
  id: string;
  order: number;
  offeringId: string;
  majorId: string;
  majorName: string;
  universityName: string;
  method: AdmissionMethodType;
  methodLabel: string;
  passionLevel: 1 | 2 | 3 | 4 | 5;
  tier: 'Mơ ước' | 'Phù hợp' | 'An toàn tương đối';
  note: string;
  addedAt: string;
}

export interface JournalEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  majorName: string;
  universityName: string;
  methodLabel: string;
  status: 'Đang cân nhắc' | 'Ưu tiên' | 'Đã loại bỏ' | 'Ghi chú hệ thống';
  reasonChosen: string;
  reasonEliminated: string;
  changeFactor: string;
  hesitationLevel: 1 | 2 | 3 | 4 | 5;
  confidenceLevel: 1 | 2 | 3 | 4 | 5;
}

export interface MajorComparisonNote {
  majorId: string;
  customPros: string;
  customCons: string;
  personalFitNote: string;
}

export interface OverloadSnapshot {
  date: string;
  optionsCount: number;
  changeCount: number;
  hesitation: number;
  confidence: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'gemini' | 'demo';
}

export interface VirtualRoomMessage {
  id: string;
  sender: 'advisor' | 'student';
  content: string;
  timestamp: string;
  mode?: 'gemini' | 'demo';
}

export interface VirtualRoomSession {
  roomId: string;
  startedAt: string;
  endedAt?: string;
  messages: VirtualRoomMessage[];
}

export interface UserWorkspaceData {
  userId: string;
  onboardingCompleted: boolean;
  onboardingStep: number;
  productTourStatus: ProductTourStatus;
  productTourStep: number;
  profile: StudentProfile;
  shortlistedMajorIds: string[];
  comparisonNotes: Record<string, MajorComparisonNote>;
  scenarios: AdmissionScenario[];
  wishes: WishItem[];
  journalEntries: JournalEntry[];
  overloadHistory: OverloadSnapshot[];
  chatHistory: ChatMessage[];
  virtualRoomSessions: Record<string, VirtualRoomSession>;
  bookedConsultations: string[];
}
