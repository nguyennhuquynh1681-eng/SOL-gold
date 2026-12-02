import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Compass, FlaskConical, BookOpen, MessageCircle } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { SUBJECT_OPTIONS } from '../data/mockDataset';
import { BrandLogo } from './BrandLogo';

export function OnboardingFlow() {
  const { workspace, setOnboardingStep, completeOnboarding, updateProfile } = useWorkspace();
  if (!workspace) return null;

  const step = Math.min(Math.max(workspace.onboardingStep, 0), 4);
  const [grade, setGrade] = useState(workspace.profile.grade);
  const [examScore, setExamScore] = useState(String(workspace.profile.estimatedExamScore));
  const [strongSubjects, setStrongSubjects] = useState<string[]>(workspace.profile.strongSubjects);

  const toggleSubject = (subj: string) => {
    setStrongSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const handleSaveQuickProfile = () => {
    const parsedScore = Number(examScore);
    updateProfile({
      grade: grade || 'Lớp 12',
      estimatedExamScore:
        !Number.isNaN(parsedScore) && parsedScore >= 0 && parsedScore <= 30 ? parsedScore : 25.0,
      strongSubjects,
    });
    setOnboardingStep(4);
  };

  const stepsLabels = ['Chào mừng', '4 Giải pháp', 'Lộ trình', 'Hồ sơ nhanh', 'Hoàn tất'];

  return (
    <div className="min-h-screen text-[#1F1E1C] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-3xl bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-[0_18px_48px_-18px_rgba(31,30,28,0.18)]">
        <div className="h-2 w-full bg-[#1E6B4B]" />
        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#DDD4C3]">
            <BrandLogo />
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1E6B4B]">
              <span>BƯỚC {step + 1} / 5</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#C8433B]">{stepsLabels[step]}</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="grid grid-cols-5 gap-1.5 mt-5 mb-8">
            {stepsLabels.map((label, idx) => (
              <div
                key={label}
                className={`h-2 rounded-full transition-colors ${
                  idx <= step ? 'bg-[#1E6B4B]' : 'bg-[#EFE8DA]'
                }`}
              />
            ))}
          </div>

          {step === 0 && (
            <div className="space-y-5">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#C8433B]">
                KHỞI ĐẦU HÀNH TRÌNH
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1F1E1C] leading-snug">
                Chào mừng bạn đến với Smart UniChoice!
              </h1>
              <p className="text-base font-medium text-[#4E4A42] leading-relaxed">
                Bạn không cần phải lựa chọn tất cả mọi thứ ngay hôm nay. Smart UniChoice giúp bạn hiểu bản thân, thu hẹp các phương án và từng bước xây dựng chiến lược xét tuyển phù hợp.
              </p>
              <div className="p-4 rounded-xl bg-[#E0F2EA] border border-[#9ACBB5] text-sm font-semibold text-[#144D35]">
                Bạn có thể lưu từng bước, bỏ qua những phần chưa sẵn sàng và quay lại chỉnh sửa bất cứ lúc nào.
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1E6B4B]">
                  CẤU TRÚC ỨNG DỤNG
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1E1C] mt-1">
                  4 giải pháp đồng hành cùng bạn
                </h2>
                <p className="text-sm font-medium text-[#4E4A42] mt-1">
                  Các công cụ được liên kết thành một dòng chảy thống nhất, không tách rời.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Compass,
                    color: '#C26D18',
                    bg: '#FDF1DC',
                    title: 'HIỂU BẢN THÂN & KHÁM PHÁ',
                    desc: 'Ghi nhận năng lực, sở thích, làm khảo sát định hướng và xem bản đồ nghề nghiệp.',
                  },
                  {
                    icon: BookOpen,
                    color: '#853459',
                    bg: '#F6E5EE',
                    title: 'NHẬT KÝ QUYẾT ĐỊNH',
                    desc: 'Lưu lý do chọn hoặc loại bỏ, so sánh ưu nhược điểm và theo dõi mức độ tự tin.',
                  },
                  {
                    icon: FlaskConical,
                    color: '#1B5E80',
                    bg: '#E0EFF7',
                    title: 'MÔ PHỎNG ADMISSION LAB',
                    desc: 'Chuẩn hóa điểm, thử kịch bản điểm số và xây dựng danh sách nguyện vọng cân đối.',
                  },
                  {
                    icon: MessageCircle,
                    color: '#4B6E28',
                    bg: '#EAF3DF',
                    title: 'ĐỒNG HÀNH & TƯ VẤN',
                    desc: 'Phòng tư vấn ảo theo chủ đề, tài liệu tham khảo và chatbot UniChoice AI.',
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    style={{ backgroundColor: card.bg }}
                    className="p-4 rounded-xl border border-[#DDD4C3] space-y-2"
                  >
                    <div
                      style={{ backgroundColor: card.color }}
                      className="w-8 h-8 rounded-lg text-white flex items-center justify-center"
                    >
                      <card.icon className="w-4 h-4" />
                    </div>
                    <h3
                      style={{ color: card.color }}
                      className="text-xs font-extrabold uppercase tracking-wider"
                    >
                      {card.title}
                    </h3>
                    <p className="text-xs font-medium text-[#1F1E1C] leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1B5E80]">
                  NGUYÊN TẮC HOẠT ĐỘNG
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1E1C] mt-1">
                  Quy trình sử dụng từng bước
                </h2>
                <p className="text-sm font-medium text-[#4E4A42] mt-1">
                  Hiểu bản thân → Khám phá → Thử nghiệm kịch bản → Ghi nhận tiến trình → Quyết định có căn cứ.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 py-4">
                {[
                  { label: 'Hồ sơ', color: '#1E6B4B', bg: '#E0F2EA' },
                  { label: 'Khám phá', color: '#C26D18', bg: '#FDF1DC' },
                  { label: 'Admission Lab', color: '#1B5E80', bg: '#E0EFF7' },
                  { label: 'Nhật ký', color: '#853459', bg: '#F6E5EE' },
                  { label: 'Quyết định', color: '#C8433B', bg: '#FCE9E6' },
                ].map((item, idx, arr) => (
                  <div key={item.label} className="flex sm:flex-col items-center gap-2 flex-1">
                    <div
                      style={{ backgroundColor: item.bg }}
                      className="w-full py-3 px-3 rounded-xl border border-[#DDD4C3] text-center"
                    >
                      <div
                        style={{ color: item.color }}
                        className="text-xs font-mono-num font-extrabold mb-0.5"
                      >
                        0{idx + 1}
                      </div>
                      <div className="text-sm font-bold text-[#1F1E1C]">{item.label}</div>
                    </div>
                    {idx < arr.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-[#767065] shrink-0 sm:hidden" />
                    )}
                  </div>
                ))}
              </div>

              <p className="text-sm font-medium text-[#4E4A42] leading-relaxed">
                Khi bạn cập nhật điểm ở Hồ sơ, Admission Lab sẽ tự động dùng số liệu mới. Khi bạn thay đổi nguyện vọng, Nhật ký sẽ ghi nhận tiến trình để bạn theo dõi lại dễ dàng.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1E6B4B]">
                  THIẾT LẬP NHANH
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1E1C] mt-1">
                  Hồ sơ cơ bản của bạn
                </h2>
                <p className="text-sm font-medium text-[#4E4A42] mt-1">
                  Chỉ cần vài thông tin ban đầu. Bạn có thể bỏ qua và bổ sung sau trong mục Hồ sơ của tôi.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B] mb-1.5">
                    Khối lớp hiện tại
                  </label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE]/60 border border-[#DDD4C3] rounded-lg focus:outline-none focus:border-[#1E6B4B] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B] mb-1.5">
                    Điểm thi THPT ước lượng (thang 30)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="30"
                    value={examScore}
                    onChange={(e) => setExamScore(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[#FAF6EE]/60 border border-[#DDD4C3] rounded-lg focus:outline-none focus:border-[#1E6B4B] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B] mb-2">
                  Môn học thế mạnh (chọn một vài môn bạn tự tin)
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((subj) => {
                    const active = strongSubjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleSubject(subj)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#1E6B4B] border-[#1E6B4B] text-white'
                            : 'bg-[#FAF6EE] border-[#DDD4C3] text-[#4E4A42] hover:text-[#1F1E1C]'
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

          {step === 4 && (
            <div className="space-y-5 py-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E0F2EA] text-[#1E6B4B] flex items-center justify-center border border-[#9ACBB5]">
                <Check className="w-6 h-6" />
              </div>
              <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1E6B4B]">
                HOÀN TẤT THIẾT LẬP
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1E1C]">
                Bạn đã sẵn sàng bắt đầu hành trình lựa chọn!
              </h2>
              <p className="text-sm font-medium text-[#4E4A42] leading-relaxed">
                Ngay khi nhấn nút bên dưới, hệ thống sẽ tự động mở hướng dẫn từng bước trực tiếp trên giao diện để bạn làm quen nhanh trong vài giây.
              </p>
            </div>
          )}

          {/* Footer actions */}
          <div className="mt-8 pt-6 border-t border-[#DDD4C3] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setOnboardingStep(step - 1)}
                  className="px-4 py-2 text-sm font-bold text-[#4E4A42] hover:text-[#1F1E1C] border border-[#DDD4C3] rounded-lg transition-colors inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại</span>
                </button>
              )}
              {step < 4 && (
                <button
                  type="button"
                  onClick={completeOnboarding}
                  className="px-4 py-2 text-sm font-bold text-[#4E4A42] hover:text-[#C8433B] transition-colors"
                >
                  Bỏ qua giới thiệu
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {step < 3 && (
                <button
                  type="button"
                  onClick={() => setOnboardingStep(step + 1)}
                  className="px-5 py-2.5 bg-[#C8433B] hover:bg-[#A32F28] text-white text-sm font-bold rounded-xl transition-colors inline-flex items-center gap-2 shadow-xs"
                >
                  <span>Tiếp tục</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              {step === 3 && (
                <>
                  <button
                    type="button"
                    onClick={() => setOnboardingStep(4)}
                    className="px-4 py-2.5 text-sm font-bold text-[#4E4A42] hover:text-[#1F1E1C] border border-[#DDD4C3] rounded-xl transition-colors"
                  >
                    Bỏ qua
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveQuickProfile}
                    className="px-5 py-2.5 bg-[#C8433B] hover:bg-[#A32F28] text-white text-sm font-bold rounded-xl transition-colors inline-flex items-center gap-2 shadow-xs"
                  >
                    <span>Lưu & Tiếp tục</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
              {step === 4 && (
                <button
                  type="button"
                  onClick={completeOnboarding}
                  className="px-5 py-2.5 bg-[#1E6B4B] hover:bg-[#144D35] text-white text-sm font-bold rounded-xl transition-colors inline-flex items-center gap-2 shadow-xs"
                >
                  <span>Bắt đầu khám phá & xem hướng dẫn</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
