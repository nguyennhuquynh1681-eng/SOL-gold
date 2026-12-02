import {
  UserAccount,
  UserWorkspaceData,
  StudentProfile,
  AdmissionMethodType,
} from '../types';

const ACCOUNTS_KEY = 'smart_unichoice_accounts_v1';
const ACTIVE_USER_KEY = 'smart_unichoice_active_user_v1';
const WORKSPACE_PREFIX = 'smart_unichoice_workspace_v1_';
const TOUR_FIRST_LOGIN_SYNC_KEY = 'smart_unichoice_tour_first_login_v2';
const GUEST_DEFAULT_SYNC_KEY = 'smart_unichoice_guest_default_v1';
export const GUEST_USER_ID = 'guest';

export async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash for restricted non-secure contexts
  let hash = 0;
  const raw = `${salt}:${password}`;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

export function generateSalt(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createEmptyProfile(fullName: string): StudentProfile {
  return {
    fullName,
    grade: 'Lớp 12',
    gpa10: 8.2,
    gpa11: 8.4,
    gpa12: 8.5,
    estimatedExamScore: 25.0,
    estimatedDgnlScore: 860,
    ieltsScore: 0,
    strongSubjects: ['Toán', 'Tiếng Anh'],
    interests: [],
    skills: [],
    careerDirection: '',
    financialCondition: 'Trung bình – Khá (45–75 triệu/năm)',
    preferredRegion: 'Linh hoạt toàn quốc',
    surveyResult: null,
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultWorkspace(userId: string, fullName: string): UserWorkspaceData {
  const today = new Date().toISOString().slice(0, 10);
  return {
    userId,
    onboardingCompleted: false,
    onboardingStep: 0,
    productTourStatus: 'unseen',
    productTourStep: 0,
    profile: createEmptyProfile(fullName),
    shortlistedMajorIds: [],
    comparisonNotes: {},
    scenarios: [],
    wishes: [],
    journalEntries: [],
    overloadHistory: [
      {
        date: today,
        optionsCount: 0,
        changeCount: 0,
        hesitation: 3,
        confidence: 3,
      },
    ],
    chatHistory: [],
    virtualRoomSessions: {},
    bookedConsultations: [],
  };
}

export function createGuestWorkspace(): UserWorkspaceData {
  return {
    ...createDefaultWorkspace(GUEST_USER_ID, 'bạn'),
    onboardingCompleted: true,
    onboardingStep: 5,
    productTourStatus: 'completed',
    productTourStep: 0,
  };
}

function buildDemoAccount1Workspace(userId: string): UserWorkspaceData {
  return {
    userId,
    onboardingCompleted: true,
    onboardingStep: 5,
    productTourStatus: 'unseen',
    productTourStep: 0,
    profile: {
      fullName: 'Nguyễn Minh Anh',
      grade: 'Lớp 12A1',
      gpa10: 8.6,
      gpa11: 8.8,
      gpa12: 8.9,
      estimatedExamScore: 26.8,
      estimatedDgnlScore: 935,
      ieltsScore: 6.5,
      strongSubjects: ['Toán', 'Tiếng Anh', 'Tin học'],
      interests: ['Giải quyết vấn đề logic', 'Lập trình & Công nghệ', 'Kinh doanh & Thị trường'],
      skills: ['Tư duy phản biện', 'Tự học & Tìm tài liệu', 'Giao tiếp ngoại ngữ'],
      careerDirection: 'Phân vân giữa Phát triển sản phẩm công nghệ và Kinh tế số',
      financialCondition: 'Trung bình – Khá (45–75 triệu/năm)',
      preferredRegion: 'Miền Bắc',
      surveyResult: {
        completedAt: '2026-11-20T10:15:00.000Z',
        answers: {
          favoriteActivities: ['logic', 'business'],
          learningStyle: 'structured',
          coreStrength: 'quant',
          workEnvironment: 'tech-desk',
          priorityFactor: 'growth',
        },
        suggestedGroups: [
          {
            groupName: 'Công nghệ & Kỹ thuật',
            reason: 'Bạn có điểm tựa Toán – Tin học và hứng thú với giải quyết vấn đề logic.',
            skillsToDevelop: ['Kiên nhẫn kiểm thử', 'Đọc tài liệu kỹ thuật'],
            recommendedMajorIds: ['it-cs', 'data-ai'],
          },
          {
            groupName: 'Kinh tế & Quản trị định hướng số',
            reason: 'Bạn đồng thời quan tâm đến thị trường và tính linh hoạt chuyển đổi nghề nghiệp.',
            skillsToDevelop: ['Phân tích hành vi khách hàng', 'Thuyết trình dữ liệu'],
            recommendedMajorIds: ['digital-econ'],
          },
        ],
      },
      updatedAt: '2026-11-28T09:00:00.000Z',
    },
    shortlistedMajorIds: ['it-cs', 'digital-econ', 'data-ai'],
    comparisonNotes: {
      'it-cs': {
        majorId: 'it-cs',
        customPros: 'Mình thích cảm giác tự tay làm ra một sản phẩm web chạy được.',
        customCons: 'Lo ngại khối lượng toán cao cấp và lập trình chuyên sâu năm 2–3.',
        personalFitNote: 'Có thể thử học thêm về vị trí BA hoặc Product để kết hợp cả kinh doanh.',
      },
      'digital-econ': {
        majorId: 'digital-econ',
        customPros: 'Tận dụng được IELTS 6.5 khi xét tuyển kết hợp và hợp sở thích thị trường.',
        customCons: 'Cần tự học thêm công cụ phân tích dữ liệu để tạo lợi thế.',
        personalFitNote: 'Phương án cân bằng tốt giữa công nghệ và kinh tế.',
      },
    },
    scenarios: [
      {
        id: 'sc-demo-1',
        name: 'Kịch bản A · Mức điểm hiện tại (26.8)',
        createdAt: '2026-11-25T14:20:00.000Z',
        examScore: 26.8,
        gpaAverage: 8.8,
        dgnlScore: 935,
        ieltsScore: 6.5,
        selectedMethod: 'THPT',
        selectedMajorId: 'it-cs',
        notes: 'Giữ nhịp ôn tập hiện tại, tập trung nhóm phù hợp.',
      },
      {
        id: 'sc-demo-2',
        name: 'Kịch bản B · Bứt phá THPT lên 27.7',
        createdAt: '2026-11-27T16:10:00.000Z',
        examScore: 27.7,
        gpaAverage: 8.8,
        dgnlScore: 970,
        ieltsScore: 6.5,
        selectedMethod: 'THPT',
        selectedMajorId: 'it-cs',
        notes: 'Nếu Toán và Anh tăng thêm 0.4–0.5 mỗi môn, chạm ngưỡng nhóm trường top.',
      },
      {
        id: 'sc-demo-3',
        name: 'Kịch bản C · Dùng kết hợp IELTS 6.5',
        createdAt: '2026-11-29T08:45:00.000Z',
        examScore: 26.8,
        gpaAverage: 8.8,
        dgnlScore: 935,
        ieltsScore: 6.5,
        selectedMethod: 'KET_HOP_IELTS',
        selectedMajorId: 'digital-econ',
        notes: 'Giảm áp lực điểm thi môn Anh nhờ chứng chỉ IELTS sẵn có.',
      },
    ],
    wishes: [
      {
        id: 'w-1',
        order: 1,
        offeringId: 'uet-it-thpt',
        majorId: 'it-cs',
        majorName: 'Công nghệ thông tin',
        universityName: 'Trường ĐH Công nghệ – ĐHQGHN',
        method: 'THPT',
        methodLabel: 'Điểm thi tốt nghiệp THPT',
        passionLevel: 5,
        tier: 'Mơ ước',
        note: 'Ngành yêu thích nhất nhưng cần cố gắng thêm ~0.8 điểm.',
        addedAt: '2026-11-26T10:00:00.000Z',
      },
      {
        id: 'w-2',
        order: 2,
        offeringId: 'neu-de-ielts',
        majorId: 'digital-econ',
        majorName: 'Kinh tế số & Thương mại điện tử',
        universityName: 'Đại học Kinh tế Quốc dân',
        method: 'KET_HOP_IELTS',
        methodLabel: 'Xét tuyển kết hợp chứng chỉ IELTS',
        passionLevel: 4,
        tier: 'Phù hợp',
        note: 'Tận dụng lợi thế IELTS 6.5.',
        addedAt: '2026-11-26T10:05:00.000Z',
      },
      {
        id: 'w-3',
        order: 3,
        offeringId: 'ptit-it-hocba',
        majorId: 'it-cs',
        majorName: 'Công nghệ thông tin',
        universityName: 'Học viện Công nghệ Bưu chính Viễn thông',
        method: 'HOC_BA',
        methodLabel: 'Xét tuyển kết hợp / Học bạ (Minh họa)',
        passionLevel: 4,
        tier: 'Phù hợp',
        note: 'Phương án CNTT vừa sức hơn về điểm chuẩn.',
        addedAt: '2026-11-27T11:20:00.000Z',
      },
      {
        id: 'w-4',
        order: 4,
        offeringId: 'tdtu-it-hocba',
        majorId: 'it-cs',
        majorName: 'Công nghệ thông tin',
        universityName: 'Trường Đại học Tôn Đức Thắng',
        method: 'HOC_BA',
        methodLabel: 'Xét tuyển quá trình học tập THPT',
        passionLevel: 3,
        tier: 'An toàn tương đối',
        note: 'Phương án dự phòng an toàn theo học bạ.',
        addedAt: '2026-11-28T15:00:00.000Z',
      },
    ],
    journalEntries: [
      {
        id: 'j-1',
        createdAt: '2026-11-18T19:00:00.000Z',
        updatedAt: '2026-11-18T19:00:00.000Z',
        majorName: 'Y khoa & Khoa học Sức khỏe',
        universityName: 'Khối B00 toàn quốc',
        methodLabel: 'Điểm thi THPT',
        status: 'Đã loại bỏ',
        reasonChosen: 'Gia đình từng gợi ý vì ổn định.',
        reasonEliminated: 'Mình không hợp học Sinh – Hóa chuyên sâu và thời gian học 6 năm quá dài so với dự định.',
        changeFactor: 'Sau khi làm khảo sát định hướng và xem bản đồ nghề nghiệp.',
        hesitationLevel: 4,
        confidenceLevel: 2,
      },
      {
        id: 'j-2',
        createdAt: '2026-11-25T20:15:00.000Z',
        updatedAt: '2026-11-25T20:15:00.000Z',
        majorName: 'Công nghệ thông tin',
        universityName: 'Trường ĐH Công nghệ – ĐHQGHN',
        methodLabel: 'Điểm thi tốt nghiệp THPT',
        status: 'Ưu tiên',
        reasonChosen: 'Hợp môn thế mạnh Toán – Tin, nhiều cơ hội làm sản phẩm số.',
        reasonEliminated: '',
        changeFactor: 'Điểm thi thử tăng từ 25.9 lên 26.8 nên tự tin hơn một chút.',
        hesitationLevel: 3,
        confidenceLevel: 4,
      },
      {
        id: 'j-3',
        createdAt: '2026-11-29T16:30:00.000Z',
        updatedAt: '2026-11-29T16:30:00.000Z',
        majorName: 'Kinh tế số & Thương mại điện tử',
        universityName: 'Đại học Kinh tế Quốc dân',
        methodLabel: 'Xét tuyển kết hợp chứng chỉ IELTS',
        status: 'Đang cân nhắc',
        reasonChosen: 'Tận dụng được IELTS 6.5 và mở hướng làm Business Analyst.',
        reasonEliminated: '',
        changeFactor: 'Muốn giữ thêm 1 hướng kinh tế – dữ liệu song song với CNTT.',
        hesitationLevel: 3,
        confidenceLevel: 4,
      },
    ],
    overloadHistory: [
      { date: '18/11', optionsCount: 9, changeCount: 4, hesitation: 5, confidence: 2 },
      { date: '22/11', optionsCount: 6, changeCount: 3, hesitation: 4, confidence: 3 },
      { date: '26/11', optionsCount: 4, changeCount: 2, hesitation: 3, confidence: 4 },
      { date: '30/11', optionsCount: 3, changeCount: 1, hesitation: 2, confidence: 4 },
    ],
    chatHistory: [],
    virtualRoomSessions: {},
    bookedConsultations: ['slot-1'],
  };
}

function buildDemoAccount2Workspace(userId: string): UserWorkspaceData {
  return {
    userId,
    onboardingCompleted: true,
    onboardingStep: 5,
    productTourStatus: 'unseen',
    productTourStep: 0,
    profile: {
      fullName: 'Nguyễn Đức Nhân',
      grade: 'Lớp 12D1',
      gpa10: 8.1,
      gpa11: 8.3,
      gpa12: 8.5,
      estimatedExamScore: 25.6,
      estimatedDgnlScore: 840,
      ieltsScore: 7.0,
      strongSubjects: ['Tiếng Anh', 'Ngữ văn', 'Lịch sử'],
      interests: ['Viết lách & Sáng tạo nội dung', 'Ngôn ngữ & Giao tiếp quốc tế'],
      skills: ['Thuyết trình', 'Giao tiếp ngoại ngữ', 'Làm việc nhóm'],
      careerDirection: 'Truyền thông sáng tạo hoặc Giáo dục ngoại ngữ',
      financialCondition: 'Công lập tiêu chuẩn (25–45 triệu/năm)',
      preferredRegion: 'Linh hoạt toàn quốc',
      surveyResult: null,
      updatedAt: '2026-11-26T10:00:00.000Z',
    },
    shortlistedMajorIds: ['english-lang', 'multimedia-comm', 'psychology'],
    comparisonNotes: {},
    scenarios: [
      {
        id: 'sc-huy-1',
        name: 'Kịch bản D01 hiện tại (25.6)',
        createdAt: '2026-11-28T09:00:00.000Z',
        examScore: 25.6,
        gpaAverage: 8.3,
        dgnlScore: 840,
        ieltsScore: 7.0,
        selectedMethod: 'THPT',
        selectedMajorId: 'english-lang',
        notes: 'Tập trung nâng môn Văn lên 8.5.',
      },
    ],
    wishes: [
      {
        id: 'wh-1',
        order: 1,
        offeringId: 'ajc-mm-thpt',
        majorId: 'multimedia-comm',
        majorName: 'Truyền thông đa phương tiện',
        universityName: 'Học viện Báo chí và Tuyên truyền',
        method: 'THPT',
        methodLabel: 'Điểm thi tốt nghiệp THPT',
        passionLevel: 5,
        tier: 'Mơ ước',
        note: 'Thích môi trường sáng tạo nội dung.',
        addedAt: '2026-11-28T09:10:00.000Z',
      },
      {
        id: 'wh-2',
        order: 2,
        offeringId: 'hanu-eng-thpt',
        majorId: 'english-lang',
        majorName: 'Ngôn ngữ Anh',
        universityName: 'Trường Đại học Hà Nội',
        method: 'THPT',
        methodLabel: 'Điểm thi tốt nghiệp THPT',
        passionLevel: 4,
        tier: 'Phù hợp',
        note: 'Tận dụng điểm Tiếng Anh hệ số 2.',
        addedAt: '2026-11-28T09:12:00.000Z',
      },
    ],
    journalEntries: [
      {
        id: 'jh-1',
        createdAt: '2026-11-27T18:00:00.000Z',
        updatedAt: '2026-11-27T18:00:00.000Z',
        majorName: 'Truyền thông đa phương tiện',
        universityName: 'Học viện Báo chí và Tuyên truyền',
        methodLabel: 'Điểm thi THPT',
        status: 'Đang cân nhắc',
        reasonChosen: 'Hợp sở thích viết lách và sản xuất video.',
        reasonEliminated: '',
        changeFactor: 'Đang kiểm tra thêm điều kiện nhân hệ số của tổ hợp D01.',
        hesitationLevel: 3,
        confidenceLevel: 3,
      },
    ],
    overloadHistory: [
      { date: '21/11', optionsCount: 6, changeCount: 3, hesitation: 4, confidence: 2 },
      { date: '28/11', optionsCount: 3, changeCount: 1, hesitation: 3, confidence: 3 },
    ],
    chatHistory: [],
    virtualRoomSessions: {},
    bookedConsultations: [],
  };
}

export class LocalStorageRepository {
  private initialized = false;

  async ensureSeeded(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    if (!localStorage.getItem(GUEST_DEFAULT_SYNC_KEY)) {
      localStorage.setItem(GUEST_DEFAULT_SYNC_KEY, '1');
      localStorage.removeItem(ACTIVE_USER_KEY);
    }

    const existing = this.getAccounts();
    if (existing.length > 0) {
      let migrated = false;
      const updated = existing.map((acc) => {
        if (acc.id === 'user-demo-giahuy' && acc.fullName === 'Trần Gia Huy') {
          migrated = true;
          return { ...acc, fullName: 'Nguyễn Đức Nhân' };
        }
        return acc;
      });
      if (migrated) {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated));
      }
      if (!localStorage.getItem(TOUR_FIRST_LOGIN_SYNC_KEY)) {
        localStorage.setItem(TOUR_FIRST_LOGIN_SYNC_KEY, '1');
        const ws1 = this.getWorkspace('user-demo-minhanh', 'Nguyễn Minh Anh');
        if (ws1.productTourStatus === 'completed') {
          this.saveWorkspace({ ...ws1, productTourStatus: 'unseen', productTourStep: 0 });
        }
      }
      return;
    }

    const salt1 = 'suc_seed_salt_ma';
    const salt2 = 'suc_seed_salt_gh';
    const hash1 = await hashPassword('demo1234', salt1);
    const hash2 = await hashPassword('demo1234', salt2);

    const accounts: UserAccount[] = [
      {
        id: 'user-demo-minhanh',
        fullName: 'Nguyễn Minh Anh',
        email: 'minh.anh@student.edu.vn',
        passwordHash: hash1,
        salt: salt1,
        createdAt: '2026-11-18T08:00:00.000Z',
        isDemoPreset: true,
      },
      {
        id: 'user-demo-giahuy',
        fullName: 'Nguyễn Đức Nhân',
        email: 'gia.huy@student.edu.vn',
        passwordHash: hash2,
        salt: salt2,
        createdAt: '2026-11-21T08:00:00.000Z',
        isDemoPreset: true,
      },
    ];

    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    this.saveWorkspace(buildDemoAccount1Workspace('user-demo-minhanh'));
    this.saveWorkspace(buildDemoAccount2Workspace('user-demo-giahuy'));
  }

  getAccounts(): UserAccount[] {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as UserAccount[];
    } catch {
      return [];
    }
  }

  getActiveUserId(): string | null {
    return localStorage.getItem(ACTIVE_USER_KEY);
  }

  setActiveUserId(userId: string | null): void {
    if (userId) {
      localStorage.setItem(ACTIVE_USER_KEY, userId);
    } else {
      localStorage.removeItem(ACTIVE_USER_KEY);
    }
  }

  async registerAccount(
    fullName: string,
    emailOrUsername: string,
    password: string
  ): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
    await this.ensureSeeded();
    const normalized = emailOrUsername.trim().toLowerCase();
    if (!fullName.trim() || !normalized || password.length < 4) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ họ tên, email/tên đăng nhập và mật khẩu tối thiểu 4 ký tự.' };
    }

    const accounts = this.getAccounts();
    if (accounts.some((a) => a.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'Email hoặc tên đăng nhập này đã tồn tại trên thiết bị.' };
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const newAccount: UserAccount = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fullName: fullName.trim(),
      email: normalized,
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
    };

    accounts.push(newAccount);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    const emptyWorkspace = createDefaultWorkspace(newAccount.id, newAccount.fullName);
    this.saveWorkspace(emptyWorkspace);
    this.setActiveUserId(newAccount.id);

    return { ok: true, account: newAccount };
  }

  async login(
    emailOrUsername: string,
    password: string
  ): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
    await this.ensureSeeded();
    const normalized = emailOrUsername.trim().toLowerCase();
    const accounts = this.getAccounts();
    const byEmail = accounts.find((a) => a.email.toLowerCase() === normalized);
    const nameMatches = accounts.filter((a) => a.fullName.toLowerCase() === normalized);
    const found = byEmail ?? (nameMatches.length === 1 ? nameMatches[0] : undefined);
    if (!found) {
      return { ok: false, error: 'Không tìm thấy tài khoản này.' };
    }

    const candidateHash = await hashPassword(password, found.salt);
    if (candidateHash !== found.passwordHash) {
      return { ok: false, error: 'Mật khẩu chưa chính xác.' };
    }

    this.setActiveUserId(found.id);
    return { ok: true, account: found };
  }

  switchToDemoAccount(userId: string): UserAccount | null {
    const accounts = this.getAccounts();
    const found = accounts.find((a) => a.id === userId);
    if (!found) return null;
    this.setActiveUserId(found.id);
    return found;
  }

  getWorkspace(userId: string, fallbackName = 'Học sinh'): UserWorkspaceData {
    try {
      const raw = localStorage.getItem(`${WORKSPACE_PREFIX}${userId}`);
      if (!raw) {
        const fresh = createDefaultWorkspace(userId, fallbackName);
        this.saveWorkspace(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as UserWorkspaceData;
      // Migrate older workspace records seamlessly
      if (!parsed.productTourStatus) {
        parsed.productTourStatus = parsed.onboardingCompleted ? 'completed' : 'unseen';
        parsed.productTourStep = 0;
      }
      const fc = parsed.profile?.financialCondition as string | undefined;
      if (fc === 'Tiết kiệm (Công lập tiêu chuẩn)') {
        parsed.profile.financialCondition = 'Công lập tiêu chuẩn (25–45 triệu/năm)';
      } else if (fc === 'Trung bình (15–35 triệu/năm)') {
        parsed.profile.financialCondition = 'Trung bình – Khá (45–75 triệu/năm)';
      } else if (fc === 'Linh hoạt (Chất lượng cao/Quốc tế)') {
        parsed.profile.financialCondition = 'Chất lượng cao / Quốc tế (75–130+ triệu/năm)';
      }
      if (userId === 'user-demo-giahuy' && parsed.profile?.fullName === 'Trần Gia Huy') {
        parsed.profile.fullName = 'Nguyễn Đức Nhân';
        this.saveWorkspace(parsed);
      }
      return parsed;
    } catch {
      return createDefaultWorkspace(userId, fallbackName);
    }
  }

  getGuestWorkspace(): UserWorkspaceData {
    try {
      const raw = localStorage.getItem(`${WORKSPACE_PREFIX}${GUEST_USER_ID}`);
      if (!raw) {
        const fresh = createGuestWorkspace();
        this.saveWorkspace(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as UserWorkspaceData;
      return {
        ...createGuestWorkspace(),
        ...parsed,
        userId: GUEST_USER_ID,
        onboardingCompleted: true,
      };
    } catch {
      return createGuestWorkspace();
    }
  }

  saveWorkspace(workspace: UserWorkspaceData): void {
    localStorage.setItem(`${WORKSPACE_PREFIX}${workspace.userId}`, JSON.stringify(workspace));
  }
}

export const storageRepo = new LocalStorageRepository();

export function getMethodLabel(method: AdmissionMethodType): string {
  switch (method) {
    case 'THPT':
      return 'Điểm thi tốt nghiệp THPT';
    case 'HOC_BA':
      return 'Xét học bạ THPT';
    case 'DGNL':
      return 'Đánh giá năng lực (ĐGNL)';
    case 'KET_HOP_IELTS':
      return 'Xét tuyển kết hợp IELTS';
  }
}
