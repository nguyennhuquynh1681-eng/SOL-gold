import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calculator,
  CheckCircle2,
  ExternalLink,
  ListOrdered,
  Plus,
  ShieldCheck,
  Sliders,
  Trash2,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import { ADMISSION_OFFERINGS, MAJORS_CATALOG } from '../data/mockDataset';
import { getMethodLabel } from '../services/storage';
import { AdmissionMethodType, AdmissionOffering, VerificationStatus } from '../types';

type LabStep = 'normalize' | 'scenarios' | 'wishes' | 'risk-practice' | 'verification';

function computeConvertedScore(
  offering: AdmissionOffering,
  examScore: number,
  gpaAvg: number,
  dgnlScore: number,
  ieltsScore: number
): { score: number; scale: number; note: string } {
  if (offering.method === 'DGNL') {
    return {
      score: Math.round(dgnlScore),
      scale: 1200,
      note: 'Sử dụng trực tiếp điểm thi ĐGNL thang 1200.',
    };
  }
  if (offering.method === 'HOC_BA') {
    const converted = Number((gpaAvg * 3).toFixed(2));
    return {
      score: Math.min(30, converted),
      scale: 30,
      note: `Ước lượng minh họa từ GPA trung bình ${gpaAvg.toFixed(1)} × 3.`,
    };
  }
  if (offering.method === 'KET_HOP_IELTS') {
    let ieltsConverted = 0;
    if (ieltsScore >= 7.5) ieltsConverted = 10;
    else if (ieltsScore >= 6.5) ieltsConverted = 9.5;
    else if (ieltsScore >= 6.0) ieltsConverted = 9.0;
    else if (ieltsScore >= 5.5) ieltsConverted = 8.5;
    else ieltsConverted = Number(((examScore / 3)).toFixed(2));

    const twoSubjects = Number(((examScore / 3) * 2).toFixed(2));
    const total = Math.min(30, Number((twoSubjects + ieltsConverted).toFixed(2)));
    return {
      score: total,
      scale: 30,
      note:
        ieltsScore >= (offering.minIeltsRequired ?? 5.5)
          ? `Ước lượng minh họa: 2 môn THPT (${twoSubjects}) + quy đổi IELTS ${ieltsScore} (${ieltsConverted}).`
          : `Chưa đạt ngưỡng IELTS tối thiểu (${offering.minIeltsRequired ?? 5.5}) theo điều kiện tham khảo.`,
    };
  }
  return {
    score: Number(examScore.toFixed(2)),
    scale: 30,
    note: 'Sử dụng điểm thi tốt nghiệp THPT ước lượng thang 30.',
  };
}

function classifyTier(
  studentScore: number,
  referenceCutoff: number,
  scaleMax: number
): 'Mơ ước' | 'Phù hợp' | 'An toàn tương đối' {
  const ratioDiff =
    scaleMax === 1200 ? (studentScore - referenceCutoff) / 40 : studentScore - referenceCutoff;
  if (ratioDiff >= 0.8) return 'An toàn tương đối';
  if (ratioDiff >= -0.6) return 'Phù hợp';
  return 'Mơ ước';
}

export function AdmissionLabView() {
  const {
    workspace,
    addScenario,
    deleteScenario,
    addWish,
    removeWish,
    moveWish,
    updateWishPassion,
    setActiveNav,
  } = useWorkspace();

  const [step, setStep] = useState<LabStep>('normalize');

  if (!workspace) return null;
  const { profile, scenarios, wishes } = workspace;
  const avgGpa = Number(((profile.gpa10 + profile.gpa11 + profile.gpa12) / 3).toFixed(2));

  // Step 1: Normalize state
  const [selectedOfferingId, setSelectedOfferingId] = useState<string>(ADMISSION_OFFERINGS[0].id);
  const activeOffering =
    ADMISSION_OFFERINGS.find((o) => o.id === selectedOfferingId) ?? ADMISSION_OFFERINGS[0];

  const normalizedProfileResult = computeConvertedScore(
    activeOffering,
    profile.estimatedExamScore,
    avgGpa,
    profile.estimatedDgnlScore,
    profile.ieltsScore
  );

  // Step 2: Scenario Lab state
  const [simName, setSimName] = useState('Kịch bản thử nghiệm mới');
  const [simExam, setSimExam] = useState(profile.estimatedExamScore);
  const [simGpa, setSimGpa] = useState(avgGpa);
  const [simDgnl, setSimDgnl] = useState(profile.estimatedDgnlScore);
  const [simIelts, setSimIelts] = useState(profile.ieltsScore);
  const [simMethod, setSimMethod] = useState<AdmissionMethodType>('THPT');
  const [simMajorId, setSimMajorId] = useState<string>(
    workspace.shortlistedMajorIds[0] || MAJORS_CATALOG[0].id
  );
  const [simNotes, setSimNotes] = useState('');

  // Step 3: Competition & Wishes state
  const [chartOfferingId, setChartOfferingId] = useState<string>(ADMISSION_OFFERINGS[0].id);
  const chartOffering =
    ADMISSION_OFFERINGS.find((o) => o.id === chartOfferingId) ?? ADMISSION_OFFERINGS[0];

  // Step 4: Registration simulation sandbox
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);

  // Step 5: Verification filter
  const [verifyFilter, setVerifyFilter] = useState<'Tất cả' | VerificationStatus>('Tất cả');

  const simMatchedOfferings = useMemo(() => {
    return ADMISSION_OFFERINGS.filter(
      (o) =>
        (o.majorId === simMajorId || workspace.shortlistedMajorIds.includes(o.majorId)) &&
        (simMethod === 'THPT' ? true : o.method === simMethod || o.method === 'THPT')
    ).map((o) => {
      const converted = computeConvertedScore(o, simExam, simGpa, simDgnl, simIelts);
      const tier = classifyTier(converted.score, o.referenceCutoff2025, o.scaleMax);
      return { offering: o, converted, tier };
    });
  }, [simMajorId, simMethod, simExam, simGpa, simDgnl, simIelts, workspace.shortlistedMajorIds]);

  const risks = useMemo(() => {
    const list: { title: string; detail: string; action: string }[] = [];
    const dreamCount = wishes.filter((w) => w.tier === 'Mơ ước').length;
    const safeCount = wishes.filter((w) => w.tier === 'An toàn tương đối').length;

    if (wishes.length === 0) {
      list.push({
        title: 'Chưa có nguyện vọng nào trong danh sách',
        detail: 'Bạn cần ít nhất 3–5 nguyện vọng để kiểm tra độ cân đối.',
        action: 'Quay lại bước Bản đồ cạnh tranh để thêm nguyện vọng mẫu.',
      });
    } else {
      if (safeCount === 0) {
        list.push({
          title: 'Thiếu phương án An toàn tương đối',
          detail: 'Toàn bộ nguyện vọng hiện tại đều ở mức Phù hợp hoặc Mơ ước.',
          action: 'Thêm ít nhất 1–2 nguyện vọng có điểm tham khảo thấp hơn điểm ước lượng ≥ 1.0 điểm.',
        });
      }
      if (dreamCount > Math.ceil(wishes.length / 2) && wishes.length >= 2) {
        list.push({
          title: 'Tỷ lệ nguyện vọng cạnh tranh cao lớn',
          detail: `${dreamCount}/${wishes.length} nguyện vọng đang ở nhóm Mơ ước.`,
          action: 'Cân nhắc bổ sung thêm phương án Phù hợp hoặc dùng thêm phương thức Học bạ/ĐGNL.',
        });
      }
      if (wishes.length > 10) {
        list.push({
          title: 'Số lượng nguyện vọng vượt ngưỡng gợi ý (5–10)',
          detail: `Bạn đang giữ ${wishes.length} nguyện vọng, dễ gây phân tán khi theo dõi điều kiện.`,
          action: 'Rà soát và thu gọn những phương án có mức độ yêu thích thấp.',
        });
      }
    }

    wishes.forEach((w) => {
      const off = ADMISSION_OFFERINGS.find((o) => o.id === w.offeringId);
      if (!off) return;
      if (off.minIeltsRequired && profile.ieltsScore < off.minIeltsRequired) {
        list.push({
          title: `Chưa đủ điều kiện chứng chỉ ở ${off.universityShort}`,
          detail: `Ngành ${off.majorName} (${off.methodLabel}) yêu cầu tham khảo IELTS ≥ ${off.minIeltsRequired}, hồ sơ hiện tại là ${profile.ieltsScore}.`,
          action: 'Cập nhật chứng chỉ trong Hồ sơ hoặc chuyển sang phương thức Điểm thi THPT.',
        });
      }
      if (off.verificationStatus === 'Minh họa') {
        list.push({
          title: `Dữ liệu minh họa ở ${off.universityShort}`,
          detail: `Phương án ${off.majorName} đang dùng số liệu minh họa để mô phỏng.`,
          action: 'Kiểm tra đề án tuyển sinh chính thức tại Trung tâm kiểm chứng dữ liệu.',
        });
      }
    });

    return list;
  }, [wishes, profile.ieltsScore]);

  const stepButtons: {
    id: LabStep;
    label: string;
    icon: typeof Calculator;
  }[] = [
    { id: 'normalize', label: '1. Chuẩn hóa điểm', icon: Calculator },
    { id: 'scenarios', label: '2. Mô phỏng kịch bản', icon: Sliders },
    { id: 'wishes', label: '3. Cạnh tranh & Nguyện vọng', icon: ListOrdered },
    { id: 'risk-practice', label: '4. Cảnh báo & Đăng ký thử', icon: AlertTriangle },
    { id: 'verification', label: '5. Kiểm chứng dữ liệu', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      <header className="bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(31,30,28,0.1)]">
        <div className="h-2 w-full bg-[#1B5E80]" />
        <div className="p-6 sm:p-7 bg-[#E0EFF7]/55 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-5">
              <svg
                width="76"
                height="76"
                viewBox="0 0 76 76"
                fill="none"
                aria-hidden="true"
                className="hidden sm:block shrink-0"
              >
                <rect x="2" y="2" width="72" height="72" rx="18" fill="#FFFFFF" stroke="#98C4DA" strokeWidth="1.5" />
                <path d="M31 18H45M33 18V31L20 53C19 55 20.5 58 23 58H53C55.5 58 57 55 56 53L43 31V18" stroke="#1B5E80" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M24 47H52L55 53C55.5 54 54.8 56 53 56H23C21.2 56 20.5 54 21 53L24 47Z" fill="#C8433B" fillOpacity="0.88" />
                <circle cx="35" cy="40" r="2.5" fill="#1B5E80" />
                <circle cx="42" cy="36" r="2" fill="#C26D18" />
              </svg>
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1B5E80]">
                  CHẶNG 03 · PHÒNG THÍ NGHIỆM CHIẾN LƯỢC
                </div>
                <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1F1E1C] mt-1">
                  Admission Lab
                </h1>
                <p className="text-sm font-medium text-[#4E4A42] mt-1">
                  Mô phỏng kịch bản và cân đối nguyện vọng trực tiếp từ điểm số của <strong className="text-[#1F1E1C]">{profile.fullName}</strong>.
                </p>
              </div>
            </div>

            {/* Scannable Score Strip */}
            <div className="grid grid-cols-3 gap-2 shrink-0">
              <div className="bg-white border border-[#98C4DA] rounded-xl px-3 py-2 text-center">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5E80]">THPT</div>
                <div className="text-lg font-mono-num font-extrabold text-[#1F1E1C]">{profile.estimatedExamScore}</div>
              </div>
              <div className="bg-white border border-[#98C4DA] rounded-xl px-3 py-2 text-center">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5E80]">ĐGNL</div>
                <div className="text-lg font-mono-num font-extrabold text-[#1F1E1C]">{profile.estimatedDgnlScore}</div>
              </div>
              <div className="bg-white border border-[#98C4DA] rounded-xl px-3 py-2 text-center">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5E80]">IELTS</div>
                <div className="text-lg font-mono-num font-extrabold text-[#1F1E1C]">{profile.ieltsScore || '—'}</div>
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap gap-2 pt-2 border-t border-[#98C4DA]/50" aria-label="Các bước trong Admission Lab">
            {stepButtons.map((b) => {
              const StepIcon = b.icon;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setStep(b.id)}
                  className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                    step === b.id
                      ? 'bg-[#1B5E80] border-[#1B5E80] text-white shadow-xs'
                      : 'bg-white border-[#DDD4C3] text-[#4E4A42] hover:text-[#1F1E1C] hover:border-[#1B5E80]'
                  }`}
                >
                  <StepIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{b.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* STEP 1: NORMALIZE */}
      {step === 'normalize' && (
        <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#292927]">
              Chuẩn hóa điểm xét tuyển theo đề án
            </h2>
            <p className="text-xs text-[#68645D] mt-1">
              Chọn trường, ngành và phương thức để xem công thức quy đổi và điểm ước lượng từ Hồ sơ của bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#292927] mb-1.5">
                Trường, Ngành & Phương thức xét tuyển
              </label>
              <select
                value={activeOffering.id}
                onChange={(e) => setSelectedOfferingId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7E1] rounded-lg bg-white focus:outline-none focus:border-[#758B72]"
              >
                {ADMISSION_OFFERINGS.map((off) => (
                  <option key={off.id} value={off.id}>
                    {off.universityShort} — {off.majorName} ({off.methodLabel})
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-xl bg-[#E2ECE0]/65 border border-[#627E5E]/40 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#2F523A]">Điểm quy đổi từ Hồ sơ của bạn</div>
                <div className="text-2xl font-mono-num font-semibold text-[#242422] mt-0.5">
                  {normalizedProfileResult.score}{' '}
                  <span className="text-xs font-normal text-[#5C5850]">
                    / {normalizedProfileResult.scale}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav('profile')}
                className="px-3 py-1.5 text-xs font-medium border border-[#627E5E]/40 bg-white rounded-lg text-[#2F523A] hover:border-[#2F523A]"
              >
                Sửa điểm hồ sơ
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[#EAE7E1]">
            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-[#68645D]">
                  Công thức quy đổi & Thang điểm
                </div>
                <p className="text-sm text-[#292927] mt-1 leading-relaxed">
                  {activeOffering.conversionFormulaText}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#68645D]">
                  Ghi chú tính toán từ hồ sơ hiện tại
                </div>
                <p className="text-xs text-[#405B46] mt-1">{normalizedProfileResult.note}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-[#68645D]">Điều kiện xét tuyển</div>
                <ul className="mt-1 space-y-1 text-xs text-[#292927]">
                  {activeOffering.conditions.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-[#EAE7E1] text-xs text-[#68645D] space-y-1">
                <div>
                  <strong>Trạng thái dữ liệu:</strong>{' '}
                  <span
                    className={
                      activeOffering.verificationStatus === 'Minh họa'
                        ? 'text-[#B94A48] font-medium'
                        : 'text-[#405B46] font-medium'
                    }
                  >
                    {activeOffering.verificationStatus}
                  </span>{' '}
                  · Năm {activeOffering.admissionYear}
                </div>
                <div>
                  <strong>Nguồn:</strong> {activeOffering.sourceName} (Cập nhật:{' '}
                  {activeOffering.lastUpdated})
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: SCENARIO LAB */}
      {step === 'scenarios' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#292927]">
                Admission Scenario Lab — Thử nghiệm kịch bản điểm số
              </h2>
              <p className="text-xs text-[#68645D] mt-1">
                Thay đổi điểm giả định hoặc chứng chỉ ngoại ngữ để quan sát các phương án dịch chuyển thế nào giữa các nhóm cạnh tranh.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Điểm thi THPT giả định: <span className="font-mono-num">{simExam}</span>
                </label>
                <input
                  type="range"
                  min="18"
                  max="30"
                  step="0.1"
                  value={simExam}
                  onChange={(e) => setSimExam(Number(e.target.value))}
                  className="w-full accent-[#B94A48]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  GPA TB học bạ: <span className="font-mono-num">{simGpa}</span>
                </label>
                <input
                  type="range"
                  min="6.5"
                  max="10"
                  step="0.1"
                  value={simGpa}
                  onChange={(e) => setSimGpa(Number(e.target.value))}
                  className="w-full accent-[#758B72]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Điểm ĐGNL: <span className="font-mono-num">{simDgnl}</span>
                </label>
                <input
                  type="range"
                  min="600"
                  max="1150"
                  step="10"
                  value={simDgnl}
                  onChange={(e) => setSimDgnl(Number(e.target.value))}
                  className="w-full accent-[#758B72]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Chứng chỉ IELTS: <span className="font-mono-num">{simIelts}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="8.5"
                  step="0.5"
                  value={simIelts}
                  onChange={(e) => setSimIelts(Number(e.target.value))}
                  className="w-full accent-[#758B72]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#EAE7E1]">
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Ngành trọng tâm kịch bản
                </label>
                <select
                  value={simMajorId}
                  onChange={(e) => setSimMajorId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg bg-white"
                >
                  {MAJORS_CATALOG.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Phương thức ưu tiên
                </label>
                <select
                  value={simMethod}
                  onChange={(e) => setSimMethod(e.target.value as AdmissionMethodType)}
                  className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg bg-white"
                >
                  <option value="THPT">Điểm thi THPT</option>
                  <option value="HOC_BA">Xét học bạ THPT</option>
                  <option value="DGNL">Đánh giá năng lực</option>
                  <option value="KET_HOP_IELTS">Kết hợp chứng chỉ IELTS</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Tên kịch bản để lưu
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={simName}
                    onChange={(e) => setSimName(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addScenario({
                        name: simName.trim() || `Kịch bản (${simExam})`,
                        examScore: simExam,
                        gpaAverage: simGpa,
                        dgnlScore: simDgnl,
                        ieltsScore: simIelts,
                        selectedMethod: simMethod,
                        selectedMajorId: simMajorId,
                        notes: simNotes,
                      });
                      setSimNotes('');
                    }}
                    className="px-3.5 py-2 bg-[#B94A48] hover:bg-[#a33e3c] text-white text-xs font-medium rounded-lg shrink-0"
                  >
                    Lưu kịch bản
                  </button>
                </div>
              </div>
            </div>

            {/* Live shift preview */}
            <div className="pt-4 border-t border-[#EAE7E1] space-y-3">
              <div className="text-xs font-semibold text-[#68645D]">
                Biến động các phương án theo kịch bản giả định hiện tại
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EAE7E1] text-[#68645D]">
                      <th className="py-2 pr-4 font-medium">Trường & Ngành</th>
                      <th className="py-2 pr-4 font-medium">Phương thức</th>
                      <th className="py-2 pr-4 font-medium text-right">Điểm giả định</th>
                      <th className="py-2 pr-4 font-medium text-right">Tham khảo 2025</th>
                      <th className="py-2 font-medium text-right">Phân nhóm</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE7E1]">
                    {simMatchedOfferings.map(({ offering, converted, tier }) => (
                      <tr key={offering.id}>
                        <td className="py-2.5 pr-4">
                          <div className="font-medium text-[#292927]">
                            {offering.universityShort}
                          </div>
                          <div className="text-[#68645D]">{offering.majorName}</div>
                        </td>
                        <td className="py-2.5 pr-4 text-[#68645D]">{offering.methodLabel}</td>
                        <td className="py-2.5 pr-4 text-right font-mono-num font-semibold text-[#292927]">
                          {converted.score}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono-num text-[#68645D]">
                          {offering.referenceCutoff2025} ({offering.verificationStatus})
                        </td>
                        <td className="py-2.5 text-right font-medium">
                          <span
                            className={
                              tier === 'An toàn tương đối'
                                ? 'text-[#405B46]'
                                : tier === 'Mơ ước'
                                  ? 'text-[#B94A48]'
                                  : 'text-[#292927]'
                            }
                          >
                            {tier}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Saved scenarios comparison */}
          <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#292927]">
              So sánh các kịch bản đã lưu ({scenarios.length})
            </h3>
            {scenarios.length === 0 ? (
              <p className="text-xs text-[#68645D]">
                Chưa có kịch bản nào được lưu. Hãy kéo thanh điểm phía trên và nhấn "Lưu kịch bản".
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {scenarios.map((sc) => {
                  const majorName =
                    MAJORS_CATALOG.find((m) => m.id === sc.selectedMajorId)?.name ?? '';
                  return (
                    <div
                      key={sc.id}
                      className="p-4 rounded-xl border border-[#EAE7E1] bg-[#F7F5F0]/50 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-semibold text-[#292927]">{sc.name}</div>
                        <button
                          type="button"
                          onClick={() => deleteScenario(sc.id)}
                          className="p-1 text-[#9B978F] hover:text-[#B94A48]"
                          aria-label="Xóa kịch bản"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs text-[#68645D]">
                        {majorName} · {getMethodLabel(sc.selectedMethod)}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#EAE7E1] text-xs font-mono-num">
                        <div>THPT: {sc.examScore}</div>
                        <div>GPA: {sc.gpaAverage}</div>
                        <div>ĐGNL: {sc.dgnlScore}</div>
                        <div>IELTS: {sc.ieltsScore}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSimExam(sc.examScore);
                          setSimGpa(sc.gpaAverage);
                          setSimDgnl(sc.dgnlScore);
                          setSimIelts(sc.ieltsScore);
                          setSimMethod(sc.selectedMethod);
                          setSimMajorId(sc.selectedMajorId);
                        }}
                        className="w-full mt-2 py-1.5 text-xs font-medium border border-[#EAE7E1] bg-white rounded-lg hover:border-[#758B72]"
                      >
                        Nạp lại vào thanh mô phỏng
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: COMPETITION MAP & WISHES */}
      {step === 'wishes' && (
        <div className="space-y-6">
          {/* Benchmark chart */}
          <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#292927]">
                  Bản đồ cạnh tranh theo các năm
                </h2>
                <p className="text-xs text-[#68645D] mt-0.5">
                  Hiển thị xu hướng điểm chuẩn tham khảo và mức độ cạnh tranh (không bịa tỷ lệ trúng tuyển giả).
                </p>
              </div>
              <select
                value={chartOffering.id}
                onChange={(e) => setChartOfferingId(e.target.value)}
                className="px-3 py-2 text-xs border border-[#EAE7E1] rounded-lg bg-white"
              >
                {ADMISSION_OFFERINGS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.universityShort} — {o.majorName} ({o.method})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartOffering.historicalCutoffs}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAE7E1" />
                    <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#68645D' }} />
                    <YAxis
                      domain={['auto', 'auto']}
                      tick={{ fontSize: 12, fill: '#68645D' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#EAE7E1',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <ReferenceLine
                      y={
                        computeConvertedScore(
                          chartOffering,
                          profile.estimatedExamScore,
                          avgGpa,
                          profile.estimatedDgnlScore,
                          profile.ieltsScore
                        ).score
                      }
                      stroke="#2F523A"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      label={{
                        value: 'Điểm hồ sơ của bạn',
                        position: 'insideTopRight',
                        fill: '#2F523A',
                        fontSize: 11,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="cutoff"
                      name="Điểm chuẩn"
                      stroke="#C2413B"
                      strokeWidth={2.5}
                      dot={{ r: 4.5, fill: '#C2413B' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-4 p-4 rounded-xl bg-[#F7F5F0]/60 border border-[#EAE7E1] space-y-2.5 text-xs">
                <div>
                  <span className="text-[#68645D]">Mức độ cạnh tranh:</span>{' '}
                  <strong className="text-[#292927]">{chartOffering.competitivenessLevel}</strong>
                </div>
                <div>
                  <span className="text-[#68645D]">Phân nhóm so với hồ sơ bạn:</span>{' '}
                  <strong className="text-[#405B46]">
                    {classifyTier(
                      computeConvertedScore(
                        chartOffering,
                        profile.estimatedExamScore,
                        avgGpa,
                        profile.estimatedDgnlScore,
                        profile.ieltsScore
                      ).score,
                      chartOffering.referenceCutoff2025,
                      chartOffering.scaleMax
                    )}
                  </strong>
                </div>
                <div className="text-[#68645D]">
                  Nguồn dữ liệu: {chartOffering.verificationStatus} ({chartOffering.lastUpdated})
                </div>
                <button
                  type="button"
                  disabled={wishes.some((w) => w.offeringId === chartOffering.id)}
                  onClick={() => {
                    const score = computeConvertedScore(
                      chartOffering,
                      profile.estimatedExamScore,
                      avgGpa,
                      profile.estimatedDgnlScore,
                      profile.ieltsScore
                    ).score;
                    addWish({
                      offeringId: chartOffering.id,
                      majorId: chartOffering.majorId,
                      majorName: chartOffering.majorName,
                      universityName: chartOffering.universityName,
                      method: chartOffering.method,
                      methodLabel: chartOffering.methodLabel,
                      passionLevel: 4,
                      tier: classifyTier(
                        score,
                        chartOffering.referenceCutoff2025,
                        chartOffering.scaleMax
                      ),
                      note: '',
                    });
                  }}
                  className="w-full mt-2 py-2 px-3 bg-[#B94A48] hover:bg-[#a33e3c] disabled:bg-[#EAE7E1] disabled:text-[#68645D] text-white font-medium rounded-lg inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {wishes.some((w) => w.offeringId === chartOffering.id)
                      ? 'Đã có trong danh sách nguyện vọng'
                      : 'Thêm vào danh sách nguyện vọng'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Wishes optimizer */}
          <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE7E1] pb-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#292927]">
                  Tối ưu danh sách nguyện vọng ({wishes.length})
                </h2>
                <p className="text-xs text-[#68645D] mt-1">
                  Gợi ý 5–10 lựa chọn cân đối giữa 3 nhóm (Mơ ước · Phù hợp · An toàn tương đối), ưu tiên nguyện vọng bạn thực sự yêu thích lên đầu.
                </p>
              </div>
            </div>

            {wishes.length === 0 ? (
              <p className="text-sm text-[#68645D]">
                Danh sách nguyện vọng đang trống. Hãy chọn một phương án ở biểu đồ phía trên để thêm vào.
              </p>
            ) : (
              <div className="space-y-2.5">
                {wishes.map((w, idx) => (
                  <div
                    key={w.id}
                    className="p-4 rounded-xl border border-[#EAE7E1] bg-[#F7F5F0]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-white border border-[#EAE7E1] flex items-center justify-center text-xs font-mono-num font-semibold text-[#292927] shrink-0">
                        {w.order}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#292927] truncate">
                          {w.majorName} — {w.universityName}
                        </div>
                        <div className="text-xs text-[#68645D] mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span>{w.methodLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              w.tier === 'An toàn tương đối'
                                ? 'text-[#405B46] font-medium'
                                : w.tier === 'Mơ ước'
                                  ? 'text-[#B94A48] font-medium'
                                  : 'text-[#292927] font-medium'
                            }
                          >
                            Nhóm: {w.tier}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <label className="flex items-center gap-1.5 text-xs text-[#68645D]">
                        <span>Yêu thích:</span>
                        <select
                          value={w.passionLevel}
                          onChange={(e) =>
                            updateWishPassion(w.id, Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
                          }
                          className="px-2 py-1 border border-[#EAE7E1] rounded bg-white text-xs font-mono-num"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n}/5
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveWish(w.id, 'up')}
                          className="p-1.5 border border-[#EAE7E1] rounded bg-white disabled:opacity-40"
                          aria-label="Đưa lên"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === wishes.length - 1}
                          onClick={() => moveWish(w.id, 'down')}
                          className="p-1.5 border border-[#EAE7E1] rounded bg-white disabled:opacity-40"
                          aria-label="Đưa xuống"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeWish(w.id)}
                          className="p-1.5 border border-[#EAE7E1] rounded bg-white text-[#B94A48] hover:bg-[#F6E6E3]"
                          aria-label="Xóa nguyện vọng"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 4: RISK WARNINGS & PRACTICE REGISTRATION */}
      {step === 'risk-practice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#292927]">
              Cảnh báo rủi ro chiến lược
            </h2>
            {risks.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#E8EEE5]/60 border border-[#758B72]/35 text-sm text-[#405B46] flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">Danh sách nguyện vọng hiện tại khá cân đối</div>
                  <p className="text-xs mt-1">
                    Bạn có sự phân bổ giữa nhóm mục tiêu và phương án dự phòng, không phát hiện xung đột điều kiện cơ bản.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {risks.map((r, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-[#F6E6E3]/65 border border-[#B94A48]/25 space-y-1.5"
                  >
                    <div className="text-sm font-semibold text-[#B94A48] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{r.title}</span>
                    </div>
                    <p className="text-xs text-[#292927]">{r.detail}</p>
                    <p className="text-xs text-[#68645D]">
                      <strong>Gợi ý khắc phục:</strong> {r.action}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#292927]">
                Mô phỏng đăng ký nguyện vọng
              </h2>
              <p className="text-xs text-[#68645D] mt-1">
                Không gian thực hành sắp xếp và kiểm tra lỗi trước kỳ đăng ký thật (không kết nối hay gửi hồ sơ lên hệ thống Bộ GD&ĐT).
              </p>
            </div>

            <div className="border border-[#EAE7E1] rounded-xl divide-y divide-[#EAE7E1]">
              {wishes.length === 0 ? (
                <div className="p-4 text-xs text-[#68645D]">
                  Chưa có nguyện vọng nào để thực hành đăng ký.
                </div>
              ) : (
                wishes.map((w) => (
                  <div key={w.id} className="p-3 flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#292927]">
                      NV{w.order}: {w.majorName} ({w.universityName})
                    </span>
                    <span className="text-[#68645D] shrink-0">{w.method}</span>
                  </div>
                ))
              )}
            </div>

            {practiceSubmitted ? (
              <div className="p-4 rounded-xl bg-[#E8EEE5] border border-[#758B72]/40 text-xs text-[#405B46] space-y-1">
                <div className="font-semibold">
                  Đã hoàn thành phiên mô phỏng đăng ký thử ({wishes.length} nguyện vọng)!
                </div>
                <p>
                  Hãy ghi chú cảm nhận của bạn vào Nhật ký quyết định hoặc mở Trung tâm kiểm chứng dữ liệu để rà soát đề án chính thức.
                </p>
              </div>
            ) : (
              <button
                type="button"
                disabled={wishes.length === 0}
                onClick={() => setPracticeSubmitted(true)}
                className="w-full py-2.5 px-4 bg-[#B94A48] hover:bg-[#a33e3c] disabled:bg-[#EAE7E1] disabled:text-[#68645D] text-white text-sm font-medium rounded-lg transition-colors"
              >
                Kiểm tra & Hoàn thành mô phỏng đăng ký thử
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 5: DATA VERIFICATION CENTER */}
      {step === 'verification' && (
        <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE7E1] pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#292927] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#758B72]" />
                <span>Trung tâm kiểm chứng dữ liệu</span>
              </h2>
              <p className="text-xs text-[#68645D] mt-1">
                Phân biệt minh bạch dữ liệu Chính thức, Tham khảo và Minh họa để học sinh không nhầm lẫn dữ liệu thử nghiệm với thông tin tuyển sinh thật.
              </p>
            </div>

            <div className="flex items-center gap-1 bg-[#F7F5F0] p-1 rounded-lg border border-[#EAE7E1] self-start">
              {(['Tất cả', 'Chính thức', 'Tham khảo', 'Minh họa'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setVerifyFilter(status)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    verifyFilter === status
                      ? 'bg-white text-[#292927] shadow-xs'
                      : 'text-[#68645D] hover:text-[#292927]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAE7E1] text-[#68645D]">
                  <th className="py-2.5 pr-4 font-medium">Trường & Ngành</th>
                  <th className="py-2.5 pr-4 font-medium">Phương thức</th>
                  <th className="py-2.5 pr-4 font-medium">Năm / Cập nhật</th>
                  <th className="py-2.5 pr-4 font-medium">Trạng thái</th>
                  <th className="py-2.5 font-medium">Nguồn tham chiếu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE7E1]">
                {ADMISSION_OFFERINGS.filter(
                  (o) => verifyFilter === 'Tất cả' || o.verificationStatus === verifyFilter
                ).map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-[#292927]">{o.universityShort}</div>
                      <div className="text-[#68645D]">{o.majorName}</div>
                    </td>
                    <td className="py-3 pr-4 text-[#68645D]">{o.methodLabel}</td>
                    <td className="py-3 pr-4 font-mono-num text-[#68645D]">
                      {o.admissionYear} · {o.lastUpdated}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`font-medium ${
                          o.verificationStatus === 'Minh họa'
                            ? 'text-[#B94A48]'
                            : 'text-[#405B46]'
                        }`}
                      >
                        {o.verificationStatus}
                      </span>
                    </td>
                    <td className="py-3">
                      <a
                        href={o.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#292927] hover:text-[#B94A48] inline-flex items-center gap-1 underline underline-offset-2"
                      >
                        <span>{o.sourceName}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
