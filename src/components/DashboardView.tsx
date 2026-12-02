import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  MessageCircle,
  Sparkles,
  User,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { NavSection } from '../types';

export function DashboardView() {
  const { activeAccount, workspace, setActiveNav, setChatOpen } = useWorkspace();
  if (!workspace) return null;

  const { profile, shortlistedMajorIds, scenarios, wishes, journalEntries } = workspace;

  const profileDone =
    profile.strongSubjects.length > 0 &&
    (profile.interests.length > 0 || profile.surveyResult !== null);
  const exploreDone = shortlistedMajorIds.length >= 2;
  const simulationDone = scenarios.length >= 1 || wishes.length >= 2;
  const journalDone = journalEntries.length >= 1;

  const stages: {
    id: NavSection;
    code: string;
    title: string;
    done: boolean;
    statusText: string;
    icon: typeof User;
    accentColor: string;
    softBg: string;
    borderColor: string;
  }[] = [
    {
      id: 'profile',
      code: 'CHẶNG 01',
      title: 'Hồ sơ',
      done: profileDone,
      statusText: profileDone ? 'Đã có nền tảng' : 'Cập nhật dần',
      icon: User,
      accentColor: '#1E6B4B',
      softBg: '#E0F2EA',
      borderColor: '#9ACBB5',
    },
    {
      id: 'explore',
      code: 'CHẶNG 02',
      title: 'Khám phá',
      done: exploreDone,
      statusText:
        shortlistedMajorIds.length > 0
          ? `${shortlistedMajorIds.length} ngành cân nhắc`
          : 'Chọn ngành quan tâm',
      icon: Compass,
      accentColor: '#C26D18',
      softBg: '#FDF1DC',
      borderColor: '#E8C58E',
    },
    {
      id: 'admission-lab',
      code: 'CHẶNG 03',
      title: 'Mô phỏng',
      done: simulationDone,
      statusText:
        wishes.length > 0
          ? `${wishes.length} NV · ${scenarios.length} kịch bản`
          : 'Thử kịch bản điểm',
      icon: FlaskConical,
      accentColor: '#1B5E80',
      softBg: '#E0EFF7',
      borderColor: '#98C4DA',
    },
    {
      id: 'journal',
      code: 'CHẶNG 04',
      title: 'Nhật ký',
      done: journalDone,
      statusText:
        journalEntries.length > 0
          ? `${journalEntries.length} ghi chép`
          : 'Lưu suy nghĩ',
      icon: BookOpen,
      accentColor: '#853459',
      softBg: '#F6E5EE',
      borderColor: '#D6A6BD',
    },
  ];

  const completedCount = stages.filter((s) => s.done).length;

  let nextStepTitle = '';
  let nextStepDesc = '';
  let nextStepActionLabel = '';
  let nextStepTarget: NavSection = 'profile';

  if (!profileDone) {
    nextStepTitle = 'Hoàn thiện thêm một phần nhỏ trong Hồ sơ cá nhân';
    nextStepDesc =
      'Làm Khảo sát định hướng ngắn hoặc chọn vài sở thích để hệ thống gợi ý ngành học sát hơn.';
    nextStepActionLabel = 'Mở Hồ sơ của tôi';
    nextStepTarget = 'profile';
  } else if (shortlistedMajorIds.length < 2) {
    nextStepTitle = 'Khám phá và chọn 2–4 ngành học vào danh sách cân nhắc';
    nextStepDesc =
      'Thu hẹp xuống vài ngành nổi bật sẽ giúp bạn không bị ngợp khi sang bước mô phỏng điểm.';
    nextStepActionLabel = 'Đi tới Khám phá';
    nextStepTarget = 'explore';
  } else if (wishes.length === 0) {
    nextStepTitle = `Đưa ${shortlistedMajorIds.length} ngành cân nhắc vào Admission Lab`;
    nextStepDesc =
      'Kiểm tra điểm quy đổi và lập một danh sách nguyện vọng mẫu để đánh giá khả năng trúng tuyển.';
    nextStepActionLabel = 'Mở Admission Lab';
    nextStepTarget = 'admission-lab';
  } else if (!wishes.some((w) => w.tier === 'An toàn tương đối')) {
    nextStepTitle = 'Bổ sung 1–2 phương án An toàn tương đối';
    nextStepDesc =
      'Danh sách hiện tại thiếu phương án dự phòng. Hãy thêm lựa chọn an toàn trong Admission Lab để yên tâm hơn.';
    nextStepActionLabel = 'Xem lại nguyện vọng';
    nextStepTarget = 'admission-lab';
  } else if (journalEntries.length === 0) {
    nextStepTitle = 'Ghi lại suy nghĩ vào Nhật ký quyết định';
    nextStepDesc =
      'Viết ngắn gọn lý do bạn ưu tiên nguyện vọng 1 sẽ giúp bạn nhìn rõ mức độ tự tin của mình.';
    nextStepActionLabel = 'Mở Nhật ký quyết định';
    nextStepTarget = 'journal';
  } else {
    nextStepTitle = `Đang có ${shortlistedMajorIds.length} ngành cân nhắc & ${wishes.length} nguyện vọng`;
    nextStepDesc =
      'So sánh ưu nhược điểm trong Nhật ký hoặc vào Phòng tư vấn ảo để trao đổi thêm cùng cố vấn.';
    nextStepActionLabel = 'So sánh trong Nhật ký';
    nextStepTarget = 'journal';
  }

  const firstName = activeAccount
    ? profile.fullName.trim().split(' ').slice(-2).join(' ') || profile.fullName
    : 'bạn';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Signature Hero Greeting Banner */}
      <header className="bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(31,30,28,0.12)]">
        <div className="h-2 w-full bg-[#C8433B]" />
        <div className="p-6 sm:p-7 bg-[#FCE9E6]/35 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#C8433B]">
              TRANG CHỦ · TỔNG QUAN HÀNH TRÌNH
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1F1E1C] leading-tight">
              Chào {firstName}, bước tiếp theo của bạn đã sẵn sàng.
            </h1>
            <p className="text-sm font-medium text-[#4E4A42]">
              {completedCount > 0
                ? 'Nhìn nhanh 4 chặng và điểm ước lượng bên dưới để tiếp tục đúng trọng tâm.'
                : 'Bắt đầu từ bước đơn giản nhất và lưu lại tiến trình theo nhịp độ riêng.'}
            </p>
          </div>

          {/* Quick-glance numeric KPI strip */}
          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            <div className="bg-white border border-[#DDD4C3] rounded-xl px-4 py-3 min-w-[124px]">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5E80]">
                THPT ƯỚC TÍNH
              </div>
              <div className="text-2xl font-mono-num font-extrabold text-[#1F1E1C] mt-0.5">
                {profile.estimatedExamScore.toFixed(1)}
              </div>
            </div>
            <div className="bg-white border border-[#DDD4C3] rounded-xl px-4 py-3 min-w-[124px]">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#C26D18]">
                NGÀNH & NV
              </div>
              <div className="text-2xl font-mono-num font-extrabold text-[#1F1E1C] mt-0.5">
                {shortlistedMajorIds.length} <span className="text-sm font-bold text-[#767065]">/ {wishes.length} NV</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Personal progress with signature color-coded stage cards */}
      <section
        aria-label="Tiến trình cá nhân"
        className="bg-white border border-[#DDD4C3] rounded-2xl p-6 shadow-[0_4px_20px_-10px_rgba(31,30,28,0.08)]"
      >
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1E6B4B]">
              LỘ TRÌNH 4 CHẶNG
            </div>
            <h2 className="text-lg font-bold text-[#1F1E1C] font-sans">
              Tiến trình ra quyết định
            </h2>
          </div>
          <div className="text-right">
            <span className="text-xl font-mono-num font-extrabold text-[#1E6B4B]">
              {completedCount}/4
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#767065]">
              CHẶNG ĐẠT MỐC
            </span>
          </div>
        </div>

        <div className="w-full h-2.5 bg-[#EFE8DA] rounded-full overflow-hidden mb-5">
          <div
            className="h-full bg-[#1E6B4B] rounded-full transition-all duration-300"
            style={{ width: `${Math.max(10, (completedCount / 4) * 100)}%` }}
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stages.map((st) => {
            const StageIcon = st.icon;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveNav(st.id)}
                style={{
                  backgroundColor: st.done ? st.softBg : '#FAF6EE',
                  borderColor: st.done ? st.borderColor : '#DDD4C3',
                }}
                className="text-left p-4 rounded-xl border transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div
                    style={{
                      backgroundColor: st.accentColor,
                      color: '#FFFFFF',
                    }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center shadow-xs"
                  >
                    <StageIcon className="w-4 h-4" />
                  </div>
                  {st.done && (
                    <CheckCircle2 style={{ color: st.accentColor }} className="w-4 h-4 shrink-0" />
                  )}
                </div>
                <div
                  style={{ color: st.accentColor }}
                  className="text-[10px] font-extrabold uppercase tracking-wider"
                >
                  {st.code}
                </div>
                <div className="text-base font-bold text-[#1F1E1C] mt-0.5">{st.title}</div>
                <p className="text-xs font-medium text-[#4E4A42] leading-snug mt-0.5">{st.statusText}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. One Next Step card with prominent retro graphic emblem */}
      <section
        aria-label="Bước tiếp theo được đề xuất"
        className="bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-[0_8px_28px_-14px_rgba(31,30,28,0.12)]"
      >
        <div className="h-2 w-full bg-[#C8433B]" />
        <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#C8433B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>BƯỚC TIẾP THEO ĐƯỢC ĐỀ XUẤT</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1E1C] leading-snug">
              {nextStepTitle}
            </h3>
            <p className="text-sm font-medium text-[#4E4A42] leading-relaxed">{nextStepDesc}</p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveNav(nextStepTarget)}
                className="px-5 py-2.5 bg-[#C8433B] hover:bg-[#A32F28] text-white text-sm font-bold rounded-xl transition-colors inline-flex items-center gap-2 shadow-sm"
              >
                <span>{nextStepActionLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="px-4 py-2.5 bg-[#E0F2EA] border border-[#9ACBB5] hover:bg-[#d2ebdf] text-[#144D35] text-sm font-bold rounded-xl transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#1E6B4B]" />
                <span>Hỏi UniChoice AI</span>
              </button>
            </div>
          </div>

          {/* Rich Multi-Tone Retro Geometric Compass Emblem */}
          <svg
            width="124"
            height="124"
            viewBox="0 0 124 124"
            fill="none"
            aria-hidden="true"
            className="hidden sm:block shrink-0"
          >
            <circle cx="62" cy="62" r="58" fill="#FAF6EE" stroke="#DDD4C3" strokeWidth="1.5" />
            <circle cx="62" cy="62" r="46" fill="#FDF1DC" />
            <circle cx="62" cy="62" r="32" fill="#E0F2EA" stroke="#1E6B4B" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M62 20L73 62L62 104L51 62L62 20Z" fill="#1E6B4B" />
            <path d="M20 62L62 51L104 62L62 73L20 62Z" fill="#C26D18" fillOpacity="0.85" />
            <circle cx="62" cy="62" r="10" fill="#C8433B" stroke="#FFFFFF" strokeWidth="3" />
          </svg>
        </div>
      </section>

      {/* 4. Supportive message */}
      <footer className="pt-1 text-sm font-medium text-[#4E4A42] italic">
        “Bạn không cần có tất cả câu trả lời ngay hôm nay. Hãy bắt đầu từ một lựa chọn nhỏ.”
      </footer>
    </div>
  );
}
