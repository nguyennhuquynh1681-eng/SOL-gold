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
  const { workspace, setActiveNav, setChatOpen } = useWorkspace();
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
    title: string;
    done: boolean;
    statusText: string;
    icon: typeof User;
  }[] = [
    {
      id: 'profile',
      title: 'Hồ sơ',
      done: profileDone,
      statusText: profileDone ? 'Đã có nền tảng' : 'Cập nhật dần',
      icon: User,
    },
    {
      id: 'explore',
      title: 'Khám phá',
      done: exploreDone,
      statusText:
        shortlistedMajorIds.length > 0
          ? `${shortlistedMajorIds.length} ngành cân nhắc`
          : 'Chọn ngành quan tâm',
      icon: Compass,
    },
    {
      id: 'admission-lab',
      title: 'Mô phỏng',
      done: simulationDone,
      statusText:
        wishes.length > 0
          ? `${wishes.length} NV · ${scenarios.length} kịch bản`
          : 'Thử kịch bản điểm',
      icon: FlaskConical,
    },
    {
      id: 'journal',
      title: 'Nhật ký',
      done: journalDone,
      statusText:
        journalEntries.length > 0
          ? `${journalEntries.length} ghi chép`
          : 'Lưu suy nghĩ',
      icon: BookOpen,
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
      'Bạn có thể bắt đầu bằng việc làm Khảo sát định hướng ngắn hoặc chọn vài sở thích để hệ thống gợi ý ngành học sát hơn.';
    nextStepActionLabel = 'Mở Hồ sơ của tôi';
    nextStepTarget = 'profile';
  } else if (shortlistedMajorIds.length < 2) {
    nextStepTitle = 'Khám phá và chọn từ 2–4 ngành học vào danh sách cân nhắc';
    nextStepDesc =
      'Việc thu hẹp xuống vài ngành nổi bật sẽ giúp bạn không bị ngợp khi sang bước mô phỏng điểm.';
    nextStepActionLabel = 'Đi tới Khám phá';
    nextStepTarget = 'explore';
  } else if (wishes.length === 0) {
    nextStepTitle = `Bạn đang cân nhắc ${shortlistedMajorIds.length} ngành học`;
    nextStepDesc =
      'Hãy thử đưa các ngành này vào Admission Lab để kiểm tra điểm quy đổi và lập một danh sách nguyện vọng mẫu.';
    nextStepActionLabel = 'Mở Admission Lab';
    nextStepTarget = 'admission-lab';
  } else if (!wishes.some((w) => w.tier === 'An toàn tương đối')) {
    nextStepTitle = 'Danh sách nguyện vọng hiện chưa có phương án An toàn tương đối';
    nextStepDesc =
      'Bạn đã có mục tiêu rõ ràng, hãy thử bổ sung thêm 1–2 lựa chọn dự phòng trong Admission Lab để yên tâm hơn.';
    nextStepActionLabel = 'Xem lại nguyện vọng';
    nextStepTarget = 'admission-lab';
  } else if (journalEntries.length === 0) {
    nextStepTitle = 'Ghi lại suy nghĩ hiện tại vào Nhật ký quyết định';
    nextStepDesc =
      'Viết ngắn gọn lý do bạn ưu tiên nguyện vọng 1 sẽ giúp bạn nhìn rõ mức độ tự tin của mình.';
    nextStepActionLabel = 'Mở Nhật ký quyết định';
    nextStepTarget = 'journal';
  } else {
    nextStepTitle = `Bạn đang có ${shortlistedMajorIds.length} ngành cân nhắc và ${wishes.length} nguyện vọng`;
    nextStepDesc =
      'Hãy thử so sánh ưu nhược điểm giữa các lựa chọn trong Nhật ký, hoặc vào Phòng tư vấn ảo để hỏi thêm cố vấn.';
    nextStepActionLabel = 'So sánh trong Nhật ký';
    nextStepTarget = 'journal';
  }

  const firstName = profile.fullName.trim().split(' ').slice(-2).join(' ') || profile.fullName;

  return (
    <div className="space-y-8 max-w-3xl">
      {/* 1. Greeting */}
      <header className="space-y-2.5">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#242422] leading-snug">
          Chào {firstName}, hôm nay bạn muốn tiếp tục hành trình lựa chọn của mình như thế nào?
        </h1>
        <p className="text-sm text-[#59554D]">
          {completedCount > 0
            ? 'Bạn đang tiến gần hơn đến quyết định của mình.'
            : 'Bạn có thể bắt đầu từ bước đơn giản nhất hoặc tiếp tục vào lúc khác.'}
        </p>
      </header>

      {/* 2. Personal progress */}
      <section
        aria-label="Tiến trình cá nhân"
        className="bg-white border border-[#E1DCD0] rounded-2xl p-6 shadow-[0_4px_20px_-10px_rgba(36,36,34,0.08)]"
      >
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="text-base font-semibold text-[#242422] font-sans">
            Tiến trình cá nhân
          </h2>
          <span className="text-xs font-mono-num font-semibold text-[#2E5A44]">
            {completedCount}/4 chặng
          </span>
        </div>

        <div className="w-full h-2 bg-[#EFECE5] rounded-full overflow-hidden mb-5">
          <div
            className="h-full bg-[#2E5A44] rounded-full transition-all duration-300"
            style={{ width: `${Math.max(8, (completedCount / 4) * 100)}%` }}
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
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  st.done
                    ? 'bg-[#E3EFE6]/75 border-[#6A8D73]/55 hover:border-[#2E5A44]'
                    : 'bg-[#FBF9F4] border-[#E1DCD0] hover:border-[#6A8D73]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      st.done ? 'bg-[#2E5A44] text-white' : 'bg-[#F1EDE4] text-[#59554D]'
                    }`}
                  >
                    <StageIcon className="w-3.5 h-3.5" />
                  </div>
                  {st.done && <CheckCircle2 className="w-4 h-4 text-[#2E5A44] shrink-0" />}
                </div>
                <div className="text-sm font-semibold text-[#242422]">{st.title}</div>
                <p className="text-xs text-[#59554D] leading-snug mt-0.5">{st.statusText}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. One Next Step card with subtle retro graphic accent */}
      <section
        aria-label="Bước tiếp theo được đề xuất"
        className="bg-white border border-[#E1DCD0] rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(36,36,34,0.1)]"
      >
        <div className="h-1.5 w-full bg-[#C8433B]" />
        <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-3.5 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8433B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bước tiếp theo được đề xuất</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#242422] leading-snug">
              {nextStepTitle}
            </h3>
            <p className="text-sm text-[#59554D] leading-relaxed">{nextStepDesc}</p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveNav(nextStepTarget)}
                className="px-5 py-2.5 bg-[#C8433B] hover:bg-[#A8322B] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 shadow-xs"
              >
                <span>{nextStepActionLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="px-4 py-2.5 bg-[#E3EFE6]/70 border border-[#6A8D73]/45 hover:bg-[#E3EFE6] text-[#2E5A44] text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#2E5A44]" />
                <span>Hỏi UniChoice AI</span>
              </button>
            </div>
          </div>

          {/* Retro editorial geometric emblem */}
          <svg
            width="108"
            height="108"
            viewBox="0 0 108 108"
            fill="none"
            aria-hidden="true"
            className="hidden sm:block shrink-0"
          >
            <circle cx="54" cy="54" r="50" fill="#FBF9F4" stroke="#E1DCD0" strokeWidth="1.5" />
            <circle cx="54" cy="54" r="34" fill="#E3EFE6" />
            <path d="M54 24L63 54L54 84L45 54L54 24Z" fill="#2E5A44" />
            <circle cx="54" cy="54" r="8" fill="#C8433B" stroke="#FFFFFF" strokeWidth="2.5" />
          </svg>
        </div>
      </section>

      {/* 5. Supportive message */}
      <footer className="pt-2 text-sm text-[#59554D] italic">
        “Bạn không cần có tất cả câu trả lời ngay hôm nay. Hãy bắt đầu từ một lựa chọn nhỏ.”
      </footer>
    </div>
  );
}
