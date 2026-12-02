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
    <div className="min-h-screen bg-[#F7F5F0] text-[#292927] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-3xl bg-white border border-[#EAE7E1] rounded-2xl p-6 sm:p-10 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EAE7E1]">
          <BrandLogo />
          <div className="flex items-center gap-2 text-xs text-[#68645D]">
            <span>Bước {step + 1} / 5</span>
            <span aria-hidden="true">·</span>
            <span>{stepsLabels[step]}</span>
          </div>
        </div>

        {/* Calm Progress Bar */}
        <div className="grid grid-cols-5 gap-1.5 mt-5 mb-8">
          {stepsLabels.map((label, idx) => (
            <div
              key={label}
              className={`h-2 rounded-full transition-colors ${
                idx <= step ? 'bg-[#2F523A]' : 'bg-[#EAE7E1]'
              }`}
            />
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#292927] leading-snug">
              Chào mừng bạn đến với Smart UniChoice!
            </h1>
            <p className="text-base text-[#292927]/85 leading-relaxed">
              Bạn không cần phải lựa chọn tất cả mọi thứ ngay hôm nay. Smart UniChoice sẽ giúp bạn hiểu bản thân, thu hẹp các phương án và từng bước xây dựng chiến lược xét tuyển phù hợp.
            </p>
            <div className="p-4 rounded-xl bg-[#E8EEE5]/60 border border-[#EAE7E1] text-sm text-[#405B46]">
              Bạn có thể lưu từng bước, bỏ qua những phần chưa sẵn sàng và quay lại chỉnh sửa bất cứ lúc nào.
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#292927]">
                4 giải pháp đồng hành cùng bạn
              </h2>
              <p className="text-sm text-[#68645D] mt-1">
                Các công cụ được liên kết thành một dòng chảy thống nhất, không tách rời.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Compass,
                  title: 'Hiểu bản thân',
                  desc: 'Ghi nhận năng lực, sở thích, làm khảo sát định hướng và khám phá bản đồ nghề nghiệp.',
                },
                {
                  icon: BookOpen,
                  title: 'Theo dõi quyết định',
                  desc: 'Lưu nhật ký lựa chọn, so sánh ưu nhược điểm và theo dõi mức độ phân vân qua thời gian.',
                },
                {
                  icon: FlaskConical,
                  title: 'Mô phỏng xét tuyển',
                  desc: 'Chuẩn hóa điểm, thử các kịch bản điểm số và xây dựng danh sách nguyện vọng cân đối.',
                },
                {
                  icon: MessageCircle,
                  title: 'Đồng hành cùng bạn',
                  desc: 'Phòng tư vấn ảo theo chủ đề, tài liệu tham khảo và chatbot UniChoice AI luôn sẵn sàng.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-4 rounded-xl border border-[#EAE7E1] bg-[#F7F5F0]/45 space-y-2"
                >
                  <card.icon className="w-5 h-5 text-[#C2413B]" />
                  <h3 className="text-sm font-semibold text-[#292927]">{card.title}</h3>
                  <p className="text-xs text-[#5C5850] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#292927]">
                Quy trình sử dụng từng bước
              </h2>
              <p className="text-sm text-[#68645D] mt-1">
                Hiểu rõ bản thân → Khám phá → Thử nghiệm kịch bản → Ghi nhận tiến trình → Quyết định có căn cứ.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 py-4">
              {['Hồ sơ', 'Khám phá', 'Admission Lab', 'Nhật ký', 'Quyết định'].map((item, idx, arr) => (
                <div key={item} className="flex sm:flex-col items-center gap-2 flex-1">
                  <div className="w-full py-3 px-3 rounded-xl border border-[#EAE7E1] bg-[#F7F5F0]/60 text-center">
                    <div className="text-xs font-mono-num text-[#758B72] mb-0.5">0{idx + 1}</div>
                    <div className="text-sm font-medium text-[#292927]">{item}</div>
                  </div>
                  {idx < arr.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-[#9B978F] shrink-0 sm:hidden" />
                  )}
                </div>
              ))}
            </div>

            <p className="text-sm text-[#68645D] leading-relaxed">
              Khi bạn cập nhật điểm ở Hồ sơ, Admission Lab sẽ tự động dùng số liệu mới. Khi bạn thay đổi nguyện vọng, Nhật ký sẽ ghi nhận tiến trình để bạn theo dõi lại dễ dàng.
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#292927]">
                Thiết lập hồ sơ cơ bản
              </h2>
              <p className="text-sm text-[#68645D] mt-1">
                Chỉ cần vài thông tin gợi mở ban đầu. Bạn có thể bỏ qua và bổ sung sau trong mục Hồ sơ của tôi.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1.5">
                  Khối lớp hiện tại
                </label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1.5">
                  Điểm thi THPT ước lượng (thang 30)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="30"
                  value={examScore}
                  onChange={(e) => setExamScore(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#292927] mb-2">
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

        {step === 4 && (
          <div className="space-y-5 py-4">
            <div className="w-12 h-12 rounded-full bg-[#E8EEE5] text-[#405B46] flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#292927]">
              Bạn đã sẵn sàng bắt đầu hành trình lựa chọn của mình.
            </h2>
            <p className="text-sm text-[#68645D] leading-relaxed">
              Nếu cần xem lại hướng dẫn này bất kỳ lúc nào, bạn có thể vào phần Cài đặt ở góc dưới thanh bên trái và chọn "Xem lại hướng dẫn".
            </p>
          </div>
        )}

        {/* Footer actions */}
        <div className="mt-8 pt-6 border-t border-[#EAE7E1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setOnboardingStep(step - 1)}
                className="px-4 py-2 text-sm font-medium text-[#68645D] hover:text-[#292927] border border-[#EAE7E1] rounded-lg transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại</span>
              </button>
            )}
            {step < 4 && (
              <button
                type="button"
                onClick={completeOnboarding}
                className="px-4 py-2 text-sm font-medium text-[#68645D] hover:text-[#292927] transition-colors"
              >
                Bỏ qua hướng dẫn
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < 3 && (
              <button
                type="button"
                onClick={() => setOnboardingStep(step + 1)}
                className="px-5 py-2.5 bg-[#C2413B] hover:bg-[#A6322D] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 shadow-xs"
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
                  className="px-4 py-2.5 text-sm font-medium text-[#5C5850] hover:text-[#242422] border border-[#E2DDD3] rounded-lg transition-colors"
                >
                  Bỏ qua
                </button>
                <button
                  type="button"
                  onClick={handleSaveQuickProfile}
                  className="px-5 py-2.5 bg-[#C2413B] hover:bg-[#A6322D] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 shadow-xs"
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
                className="px-5 py-2.5 bg-[#2F523A] hover:bg-[#24402D] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 shadow-xs"
              >
                <span>Bắt đầu khám phá</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
