import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, Compass, Wallet, MapPin, UserCheck, ClipboardList } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  INTEREST_OPTIONS,
  MAJORS_CATALOG,
  ORIENTATION_SURVEY_QUESTIONS,
  SKILL_OPTIONS,
  SUBJECT_OPTIONS,
} from '../data/mockDataset';
import { StudentProfile, SurveyAnswers, SurveyResult } from '../types';

export function ProfileView() {
  const { workspace, updateProfile, saveSurveyResult, toggleShortlistMajor, setActiveNav } =
    useWorkspace();
  const [activeTab, setActiveTab] = useState<'profile' | 'survey'>('profile');
  const [formStep, setFormStep] = useState<0 | 1 | 2>(0);
  const [savedToast, setSavedToast] = useState('');

  if (!workspace) return null;

  const [draft, setDraft] = useState<StudentProfile>(workspace.profile);

  // Survey state
  const [surveyAnswers, setSurveyAnswers] = useState<SurveyAnswers>(
    workspace.profile.surveyResult?.answers ?? {
      favoriteActivities: [],
      learningStyle: '',
      coreStrength: '',
      workEnvironment: '',
      priorityFactor: '',
    }
  );
  const [surveyStep, setSurveyStep] = useState(0);
  const [editingSurvey, setEditingSurvey] = useState(!workspace.profile.surveyResult);

  const triggerSavedNotice = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 3000);
  };

  const handleSaveStep = (nextStep?: 0 | 1 | 2) => {
    updateProfile(draft);
    triggerSavedNotice('Đã lưu thông tin hồ sơ. Admission Lab và gợi ý ngành sẽ dùng số liệu mới này.');
    if (nextStep !== undefined) {
      setFormStep(nextStep);
    }
  };

  const toggleListValue = (field: 'strongSubjects' | 'interests' | 'skills', value: string) => {
    setDraft((prev) => {
      const current = prev[field];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [field]: next };
    });
  };

  const handleSurveySelect = (qId: keyof SurveyAnswers, value: string, multi: boolean) => {
    setSurveyAnswers((prev) => {
      if (multi) {
        const list = prev.favoriteActivities;
        const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
        return { ...prev, favoriteActivities: next };
      }
      return { ...prev, [qId]: value };
    });
  };

  const computeSurveyResult = () => {
    const groups: SurveyResult['suggestedGroups'] = [];
    const acts = surveyAnswers.favoriteActivities;

    if (
      acts.includes('logic') ||
      acts.includes('hands-on') ||
      surveyAnswers.coreStrength === 'quant' ||
      surveyAnswers.workEnvironment === 'tech-desk'
    ) {
      groups.push({
        groupName: 'Công nghệ & Kỹ thuật',
        reason:
          'Bạn thể hiện sự hứng thú với tư duy logic, giải quyết vấn đề có cấu trúc hoặc làm việc với hệ thống kỹ thuật.',
        skillsToDevelop: ['Toán ứng dụng & thống kê', 'Đọc tài liệu chuyên ngành', 'Kiên nhẫn kiểm thử'],
        recommendedMajorIds: ['it-cs', 'data-ai', 'mechatronics'],
      });
    }

    if (
      acts.includes('business') ||
      surveyAnswers.workEnvironment === 'dynamic-biz' ||
      surveyAnswers.priorityFactor === 'growth'
    ) {
      groups.push({
        groupName: 'Kinh tế, Quản trị & Kinh doanh số',
        reason:
          'Bạn quan tâm tới cách thị trường vận hành, phân tích quyết định kinh doanh và môi trường tương tác năng động.',
        skillsToDevelop: ['Phân tích số liệu kinh doanh', 'Giao tiếp & đàm phán', 'Ngoại ngữ thương mại'],
        recommendedMajorIds: ['digital-econ', 'business-admin', 'finance-banking'],
      });
    }

    if (
      acts.includes('communication') ||
      surveyAnswers.coreStrength === 'language' ||
      surveyAnswers.workEnvironment === 'studio-media'
    ) {
      groups.push({
        groupName: 'Ngôn ngữ & Truyền thông sáng tạo',
        reason:
          'Bạn có xu hướng diễn đạt ý tưởng tốt qua ngôn ngữ, hình ảnh hoặc truyền tải câu chuyện.',
        skillsToDevelop: ['Viết có cấu trúc', 'Tư duy phản biện', 'Xây dựng hồ sơ sản phẩm cá nhân'],
        recommendedMajorIds: ['english-lang', 'multimedia-comm'],
      });
    }

    if (
      acts.includes('people') ||
      surveyAnswers.coreStrength === 'care' ||
      surveyAnswers.workEnvironment === 'lab-care' ||
      surveyAnswers.priorityFactor === 'impact'
    ) {
      groups.push({
        groupName: 'Khoa học Xã hội, Giáo dục & Sức khỏe',
        reason:
          'Bạn ưu tiên giá trị hỗ trợ con người trực tiếp, sự bền bỉ và tác động tích cực tới cộng đồng.',
        skillsToDevelop: ['Lắng nghe chủ động', 'Quản lý cảm xúc cá nhân', 'Đọc nghiên cứu khoa học'],
        recommendedMajorIds: ['psychology', 'medicine-health'],
      });
    }

    if (groups.length === 0) {
      groups.push({
        groupName: 'Nhóm ngành Giao thoa (Kinh tế số & Ngôn ngữ)',
        reason:
          'Lựa chọn của bạn khá cân bằng giữa nhiều lĩnh vực, phù hợp với các ngành có tính ứng dụng rộng.',
        skillsToDevelop: ['Ngoại ngữ', 'Kỹ năng phân tích dữ liệu cơ bản'],
        recommendedMajorIds: ['digital-econ', 'business-admin', 'english-lang'],
      });
    }

    const result: SurveyResult = {
      completedAt: new Date().toISOString(),
      answers: surveyAnswers,
      suggestedGroups: groups.slice(0, 3),
    };
    saveSurveyResult(result);
    setEditingSurvey(false);
    triggerSavedNotice('Đã lưu kết quả khảo sát định hướng vào hồ sơ của bạn.');
  };

  const currentQuestion = ORIENTATION_SURVEY_QUESTIONS[surveyStep];
  const stepTitles = [
    '01. Kết quả học tập & Thế mạnh',
    '02. Sở thích, Năng lực & Định hướng',
    '03. Điều kiện học tập & Khu vực',
  ];

  return (
    <div className="space-y-6">
      <header className="bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(31,30,28,0.1)]">
        <div className="h-2 w-full bg-[#1E6B4B]" />
        <div className="p-6 sm:p-7 bg-[#E0F2EA]/50 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            <svg
              width="76"
              height="76"
              viewBox="0 0 76 76"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block shrink-0"
            >
              <rect x="2" y="2" width="72" height="72" rx="18" fill="#FFFFFF" stroke="#9ACBB5" strokeWidth="1.5" />
              <circle cx="38" cy="28" r="11" fill="#1E6B4B" />
              <path d="M20 58C20 48.0589 28.0589 40 38 40C47.9411 40 56 48.0589 56 58" fill="#C8433B" />
              <circle cx="57" cy="20" r="6" fill="#FDF1DC" stroke="#C26D18" strokeWidth="2" />
            </svg>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1E6B4B]">
                CHẶNG 01 · THẤU HIỂU BẢN THÂN
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1F1E1C] mt-1">
                Hồ sơ của tôi
              </h1>
              <p className="text-sm font-medium text-[#4E4A42] mt-1">
                Cập nhật điểm số, thế mạnh và khảo sát để cá nhân hóa toàn bộ gợi ý.
              </p>
            </div>
          </div>

          <div className="flex items-center bg-white p-1.5 rounded-xl border border-[#DDD4C3] self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'bg-[#1E6B4B] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Hồ sơ cá nhân</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('survey')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === 'survey'
                  ? 'bg-[#1E6B4B] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Khảo sát định hướng</span>
            </button>
          </div>
        </div>
      </header>

      {savedToast && (
        <div className="p-3.5 rounded-xl bg-[#E0F2EA] border border-[#1E6B4B]/40 text-sm font-bold text-[#144D35] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="bg-white border border-[#DDD4C3] rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_4px_20px_-10px_rgba(31,30,28,0.08)]">
          {/* Step switcher */}
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#DDD4C3]">
            {stepTitles.map((title, idx) => (
              <button
                key={title}
                type="button"
                onClick={() => setFormStep(idx as 0 | 1 | 2)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors ${
                  formStep === idx
                    ? 'bg-[#1E6B4B] border-[#1E6B4B] text-white shadow-xs'
                    : 'bg-[#FAF6EE] border-[#DDD4C3] text-[#4E4A42] hover:text-[#1F1E1C] hover:border-[#1E6B4B]'
                }`}
              >
                {title}
              </button>
            ))}
          </div>

          {formStep === 0 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#292927] mb-1.5">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    value={draft.fullName}
                    onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292927] mb-1.5">
                    Lớp hiện tại
                  </label>
                  <input
                    type="text"
                    value={draft.grade}
                    onChange={(e) => setDraft({ ...draft, grade: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#292927] mb-1.5">
                    GPA Lớp 10 (thang 10)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={draft.gpa10}
                    onChange={(e) => setDraft({ ...draft, gpa10: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292927] mb-1.5">
                    GPA Lớp 11 (thang 10)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={draft.gpa11}
                    onChange={(e) => setDraft({ ...draft, gpa11: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292927] mb-1.5">
                    GPA Lớp 12 (thang 10)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={draft.gpa12}
                    onChange={(e) => setDraft({ ...draft, gpa12: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#EAE7E1]">
                <div>
                  <label className="block text-xs font-medium text-[#292927] mb-1.5">
                    Điểm thi THPT ước lượng (thang 30)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="30"
                    value={draft.estimatedExamScore}
                    onChange={(e) =>
                      setDraft({ ...draft, estimatedExamScore: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292927] mb-1.5">
                    Điểm ĐGNL ước lượng (thang 1200)
                  </label>
                  <input
                    type="number"
                    step="10"
                    min="0"
                    max="1200"
                    value={draft.estimatedDgnlScore}
                    onChange={(e) =>
                      setDraft({ ...draft, estimatedDgnlScore: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292927] mb-1.5">
                    Chứng chỉ IELTS (0 nếu chưa có)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    value={draft.ieltsScore}
                    onChange={(e) => setDraft({ ...draft, ieltsScore: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292927] mb-2">
                  Môn học thế mạnh
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((subj) => {
                    const active = draft.strongSubjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleListValue('strongSubjects', subj)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#E8EEE5] border-[#758B72] text-[#405B46]'
                            : 'bg-white border-[#EAE7E1] text-[#68645D] hover:text-[#292927]'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {formStep === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B] mb-2">
                  Sở thích & Mối quan tâm nổi bật
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const active = draft.interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleListValue('interests', item)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#1E6B4B] border-[#1E6B4B] text-white'
                            : 'bg-[#FAF6EE] border-[#DDD4C3] text-[#4E4A42] hover:text-[#1F1E1C] hover:border-[#1E6B4B]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B] mb-2">
                  Năng lực cá nhân hiện có
                </label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.map((item) => {
                    const active = draft.skills.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleListValue('skills', item)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#1E6B4B] border-[#1E6B4B] text-white'
                            : 'bg-[#FAF6EE] border-[#DDD4C3] text-[#4E4A42] hover:text-[#1F1E1C] hover:border-[#1E6B4B]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B] mb-1.5">
                  Định hướng nghề nghiệp hoặc băn khoăn hiện tại (không bắt buộc)
                </label>
                <textarea
                  rows={3}
                  value={draft.careerDirection}
                  onChange={(e) => setDraft({ ...draft, careerDirection: e.target.value })}
                  placeholder="Ví dụ: Đang cân nhắc giữa Công nghệ thông tin và Kinh tế số..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE]/50 border border-[#DDD4C3] rounded-lg focus:outline-none focus:border-[#1E6B4B] focus:bg-white"
                />
              </div>
            </div>
          )}

          {formStep === 2 && (
            <div className="space-y-6">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#C8433B] mb-2">
                  <Wallet className="w-3.5 h-3.5 text-[#C8433B]" />
                  <span>Mức chi phí học đại học dự kiến mỗi năm (bao gồm học phí & sinh hoạt)</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      'Công lập tiêu chuẩn (25–45 triệu/năm)',
                      'Trung bình – Khá (45–75 triệu/năm)',
                      'Chất lượng cao / Quốc tế (75–130+ triệu/năm)',
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDraft({ ...draft, financialCondition: opt })}
                      className={`p-4 text-left rounded-xl border text-xs font-bold transition-colors ${
                        draft.financialCondition === opt
                          ? 'bg-[#E0F2EA] border-[#1E6B4B] text-[#144D35]'
                          : 'bg-[#FAF6EE]/60 border-[#DDD4C3] text-[#4E4A42] hover:text-[#1F1E1C]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B] mb-2">
                  <MapPin className="w-3.5 h-3.5 text-[#1E6B4B]" />
                  <span>Khu vực mong muốn theo học</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(
                    [
                      'Miền Bắc',
                      'Miền Trung',
                      'Miền Nam',
                      'Linh hoạt toàn quốc',
                    ] as const
                  ).map((reg) => (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setDraft({ ...draft, preferredRegion: reg })}
                      className={`p-3 text-center rounded-xl border text-xs font-bold transition-colors ${
                        draft.preferredRegion === reg
                          ? 'bg-[#E0F2EA] border-[#1E6B4B] text-[#144D35]'
                          : 'bg-[#FAF6EE]/60 border-[#DDD4C3] text-[#4E4A42] hover:text-[#1F1E1C]'
                      }`}
                    >
                      {reg}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step controls */}
          <div className="pt-5 border-t border-[#DDD4C3] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {formStep > 0 && (
                <button
                  type="button"
                  onClick={() => setFormStep((formStep - 1) as 0 | 1 | 2)}
                  className="px-4 py-2 text-sm font-bold border border-[#DDD4C3] rounded-lg text-[#4E4A42] hover:text-[#1F1E1C] inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại</span>
                </button>
              )}
              {formStep < 2 && (
                <button
                  type="button"
                  onClick={() => setFormStep((formStep + 1) as 0 | 1 | 2)}
                  className="px-3 py-2 text-sm font-bold text-[#4E4A42] hover:text-[#1F1E1C]"
                >
                  Bỏ qua bước này
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSaveStep()}
                className="px-4 py-2 text-sm font-bold border border-[#1E6B4B] text-[#1E6B4B] hover:bg-[#E0F2EA] rounded-lg transition-colors"
              >
                Lưu
              </button>
              {formStep < 2 ? (
                <button
                  type="button"
                  onClick={() => handleSaveStep((formStep + 1) as 0 | 1 | 2)}
                  className="px-4 py-2 text-sm font-bold bg-[#C8433B] hover:bg-[#A32F28] text-white rounded-lg transition-colors inline-flex items-center gap-1.5 shadow-xs"
                >
                  <span>Lưu & Tiếp tục</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleSaveStep();
                    setActiveNav('explore');
                  }}
                  className="px-4 py-2 text-sm font-bold bg-[#C8433B] hover:bg-[#A32F28] text-white rounded-lg transition-colors inline-flex items-center gap-1.5 shadow-xs"
                >
                  <span>Lưu & Sang Khám phá</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'survey' && (
        <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 sm:p-8 space-y-6">
          {workspace.profile.surveyResult && !editingSurvey ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE7E1] pb-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#292927]">
                    Gợi ý định hướng từ khảo sát của bạn
                  </h2>
                  <p className="text-xs text-[#68645D] mt-1">
                    Lưu ý: Kết quả này chỉ mang tính tham khảo giúp bạn thu hẹp phạm vi tìm hiểu, không quyết định chính xác ngành nghề phù hợp.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSurveyStep(0);
                    setEditingSurvey(true);
                  }}
                  className="px-3.5 py-2 text-xs font-medium border border-[#EAE7E1] hover:border-[#758B72] rounded-lg text-[#292927]"
                >
                  Làm lại khảo sát
                </button>
              </div>

              <div className="space-y-4">
                {workspace.profile.surveyResult.suggestedGroups.map((grp) => (
                  <div
                    key={grp.groupName}
                    className="p-5 rounded-xl border border-[#EAE7E1] bg-[#F7F5F0]/40 space-y-3"
                  >
                    <h3 className="text-base font-semibold text-[#292927] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#758B72]" />
                      <span>{grp.groupName}</span>
                    </h3>
                    <p className="text-sm text-[#292927]/85 leading-relaxed">{grp.reason}</p>
                    <div className="text-xs text-[#68645D]">
                      <strong>Năng lực nên rèn thêm:</strong> {grp.skillsToDevelop.join(' · ')}
                    </div>
                    <div className="pt-2 border-t border-[#EAE7E1] flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-[#68645D]">
                        Các ngành nên tìm hiểu tiếp:
                      </span>
                      {grp.recommendedMajorIds.map((mId) => {
                        const major = MAJORS_CATALOG.find((m) => m.id === mId);
                        if (!major) return null;
                        const saved = workspace.shortlistedMajorIds.includes(mId);
                        return (
                          <button
                            key={mId}
                            type="button"
                            onClick={() => toggleShortlistMajor(mId)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                              saved
                                ? 'bg-[#E8EEE5] border-[#758B72] text-[#405B46]'
                                : 'bg-white border-[#EAE7E1] text-[#292927] hover:border-[#758B72]'
                            }`}
                          >
                            {major.name} {saved ? '· Đã lưu' : '+ Lưu cân nhắc'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveNav('explore')}
                  className="px-4 py-2.5 bg-[#B94A48] hover:bg-[#a33e3c] text-white text-sm font-medium rounded-lg inline-flex items-center gap-2"
                >
                  <Compass className="w-4 h-4" />
                  <span>Khám phá chi tiết các ngành học</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#EAE7E1] pb-4">
                <div>
                  <div className="text-xs text-[#758B72] font-medium">
                    Câu hỏi {surveyStep + 1} / {ORIENTATION_SURVEY_QUESTIONS.length}
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[#292927] mt-1">
                    {currentQuestion.title}
                  </h2>
                </div>
              </div>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const qId = currentQuestion.id as keyof SurveyAnswers;
                  const selected = currentQuestion.multi
                    ? surveyAnswers.favoriteActivities.includes(opt.value)
                    : surveyAnswers[qId] === opt.value;

                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSurveySelect(qId, opt.value, currentQuestion.multi)}
                      className={`w-full text-left p-4 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#E8EEE5]/70 border-[#758B72] text-[#292927] font-medium'
                          : 'bg-white border-[#EAE7E1] text-[#292927] hover:bg-[#F7F5F0]/60'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && <Check className="w-4 h-4 text-[#405B46] shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#EAE7E1] flex items-center justify-between">
                <button
                  type="button"
                  disabled={surveyStep === 0}
                  onClick={() => setSurveyStep((s) => Math.max(0, s - 1))}
                  className="px-4 py-2 text-sm font-medium border border-[#EAE7E1] rounded-lg text-[#68645D] disabled:opacity-40"
                >
                  Quay lại
                </button>
                {surveyStep < ORIENTATION_SURVEY_QUESTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setSurveyStep((s) => s + 1)}
                    className="px-5 py-2 bg-[#B94A48] hover:bg-[#a33e3c] text-white text-sm font-medium rounded-lg inline-flex items-center gap-1.5"
                  >
                    <span>Tiếp tục</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={computeSurveyResult}
                    className="px-5 py-2 bg-[#758B72] hover:bg-[#405B46] text-white text-sm font-medium rounded-lg inline-flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Xem gợi ý định hướng</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
