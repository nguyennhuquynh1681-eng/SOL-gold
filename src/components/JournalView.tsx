import React, { useState } from 'react';
import { Activity, CheckCircle2, Edit3, HelpCircle, Layers, PenLine, Plus, RefreshCw, Scale, Trash2, X } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import { MAJORS_CATALOG } from '../data/mockDataset';
import { JournalEntry } from '../types';

export function JournalView() {
  const {
    workspace,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    saveComparisonNote,
  } = useWorkspace();

  const [activeTab, setActiveTab] = useState<'entries' | 'compare' | 'overload'>('entries');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    majorName: '',
    universityName: '',
    methodLabel: 'Điểm thi tốt nghiệp THPT',
    status: 'Đang cân nhắc' as JournalEntry['status'],
    reasonChosen: '',
    reasonEliminated: '',
    changeFactor: '',
    hesitationLevel: 3 as 1 | 2 | 3 | 4 | 5,
    confidenceLevel: 3 as 1 | 2 | 3 | 4 | 5,
  });

  // Comparison selection
  const defaultCompareIds =
    workspace && workspace.shortlistedMajorIds.length >= 2
      ? workspace.shortlistedMajorIds.slice(0, 3)
      : MAJORS_CATALOG.slice(0, 2).map((m) => m.id);
  const [compareIds, setCompareIds] = useState<string[]>(defaultCompareIds);

  if (!workspace) return null;

  const { journalEntries, overloadHistory, shortlistedMajorIds, wishes, comparisonNotes } =
    workspace;

  const openNewModal = () => {
    setEditingId(null);
    setFormState({
      majorName: MAJORS_CATALOG[0].name,
      universityName: '',
      methodLabel: 'Điểm thi tốt nghiệp THPT',
      status: 'Đang cân nhắc',
      reasonChosen: '',
      reasonEliminated: '',
      changeFactor: '',
      hesitationLevel: 3,
      confidenceLevel: 3,
    });
    setModalOpen(true);
  };

  const openEditModal = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setFormState({
      majorName: entry.majorName,
      universityName: entry.universityName,
      methodLabel: entry.methodLabel,
      status: entry.status,
      reasonChosen: entry.reasonChosen,
      reasonEliminated: entry.reasonEliminated,
      changeFactor: entry.changeFactor,
      hesitationLevel: entry.hesitationLevel,
      confidenceLevel: entry.confidenceLevel,
    });
    setModalOpen(true);
  };

  const handleSubmitEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.majorName.trim()) return;
    if (editingId) {
      updateJournalEntry(editingId, formState);
    } else {
      addJournalEntry(formState);
    }
    setModalOpen(false);
  };

  const toggleCompareMajor = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  // Overload metrics (Max 4 highlighted metrics, combined behavioral + self-report, neutral language)
  const activeOptionsCount = new Set([
    ...shortlistedMajorIds,
    ...wishes.map((w) => w.majorId),
  ]).size;
  const totalRecentChanges = overloadHistory
    .slice(-4)
    .reduce((sum, item) => sum + item.changeCount, 0);
  const manualEntries = journalEntries.filter((j) => j.status !== 'Ghi chú hệ thống');
  const avgHesitation =
    manualEntries.length > 0
      ? (
          manualEntries.reduce((s, j) => s + j.hesitationLevel, 0) / manualEntries.length
        ).toFixed(1)
      : String(overloadHistory[overloadHistory.length - 1]?.hesitation ?? 3);
  const avgConfidence =
    manualEntries.length > 0
      ? (
          manualEntries.reduce((s, j) => s + j.confidenceLevel, 0) / manualEntries.length
        ).toFixed(1)
      : String(overloadHistory[overloadHistory.length - 1]?.confidence ?? 3);

  const getNeutralOverloadReflection = () => {
    const hes = Number(avgHesitation);
    const conf = Number(avgConfidence);
    if (activeOptionsCount > 6 && hes >= 4) {
      return 'Hiện tại bạn đang giữ nhiều phương án song song kèm mức phân vân cao. Điều này khá bình thường khi mới tìm hiểu; bạn có thể thử gom lại còn 3–4 hướng ưu tiên để nhẹ đầu hơn.';
    }
    if (conf >= 4 && activeOptionsCount <= 5) {
      return 'Số phương án đang cân nhắc ở mức gọn gàng và mức tự tin của bạn khá ổn định. Hãy tiếp tục kiểm chứng điều kiện xét tuyển ở Admission Lab.';
    }
    return 'Nhịp độ cân nhắc của bạn đang ở trạng thái trung bình. Không cần vội chốt ngay — mỗi ghi chú nhỏ giúp bạn hiểu rõ lý do đằng sau lựa chọn của mình.';
  };

  return (
    <div className="space-y-6">
      <header className="bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(31,30,28,0.1)]">
        <div className="h-2 w-full bg-[#853459]" />
        <div className="p-6 sm:p-7 bg-[#F6E5EE]/55 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            <svg
              width="76"
              height="76"
              viewBox="0 0 76 76"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block shrink-0"
            >
              <rect x="2" y="2" width="72" height="72" rx="18" fill="#FFFFFF" stroke="#D6A6BD" strokeWidth="1.5" />
              <rect x="20" y="17" width="36" height="42" rx="6" fill="#F6E5EE" stroke="#853459" strokeWidth="2" />
              <path d="M28 29H48M28 37H48M28 45H40" stroke="#853459" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="51" cy="49" r="7" fill="#C8433B" stroke="#FFFFFF" strokeWidth="2" />
            </svg>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#853459]">
                CHẶNG 04 · PHẢN CHIẾU & SO SÁNH
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1F1E1C] mt-1">
                Nhật ký quyết định
              </h1>
              <p className="text-sm font-medium text-[#4E4A42] mt-1">
                Lưu lý do chọn hoặc loại bỏ, so sánh ưu nhược điểm và đo mức độ tự tin của bạn.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center bg-white p-1.5 rounded-xl border border-[#DDD4C3] self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('entries')}
              className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === 'entries'
                  ? 'bg-[#853459] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Nhật ký lựa chọn</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('compare')}
              className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === 'compare'
                  ? 'bg-[#853459] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>So sánh ưu nhược điểm</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('overload')}
              className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === 'overload'
                  ? 'bg-[#853459] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Chỉ số cân nhắc</span>
            </button>
          </div>
        </div>
      </header>

      {/* TAB 1: DECISION ENTRIES */}
      {activeTab === 'entries' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-[#68645D]">
              Tổng số ghi chép: <strong className="text-[#292927]">{journalEntries.length}</strong>
            </div>
            <button
              type="button"
              onClick={openNewModal}
              className="px-4 py-2 bg-[#B94A48] hover:bg-[#a33e3c] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm ghi chép mới</span>
            </button>
          </div>

          {journalEntries.length === 0 ? (
            <div className="bg-white border border-[#EAE7E1] rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-[#68645D]">
                Chưa có nhật ký nào. Bạn có thể ghi lại lý do vì sao mình thích hoặc loại bỏ một ngành học.
              </p>
              <button
                type="button"
                onClick={openNewModal}
                className="px-4 py-2 bg-[#B94A48] text-white text-xs font-medium rounded-lg"
              >
                Viết ghi chép đầu tiên
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {journalEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="bg-white border border-[#EAE7E1] rounded-2xl p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#68645D] flex flex-wrap items-center gap-1.5">
                        <span>{new Date(entry.createdAt).toLocaleDateString('vi-VN')}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-medium ${
                            entry.status === 'Ưu tiên'
                              ? 'text-[#405B46]'
                              : entry.status === 'Đã loại bỏ'
                                ? 'text-[#B94A48]'
                                : 'text-[#292927]'
                          }`}
                        >
                          {entry.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.methodLabel}</span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#292927] mt-1">
                        {entry.majorName}
                        {entry.universityName ? ` — ${entry.universityName}` : ''}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(entry)}
                        className="p-2 border border-[#EAE7E1] rounded-lg text-[#68645D] hover:text-[#292927]"
                        aria-label="Chỉnh sửa ghi chép"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteJournalEntry(entry.id)}
                        className="p-2 border border-[#EAE7E1] rounded-lg text-[#B94A48] hover:bg-[#F6E6E3]"
                        aria-label="Xóa ghi chép"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed pt-2 border-t border-[#EAE7E1]">
                    {entry.reasonChosen && (
                      <div>
                        <span className="font-semibold text-[#405B46]">Lý do lựa chọn: </span>
                        <span className="text-[#292927]">{entry.reasonChosen}</span>
                      </div>
                    )}
                    {entry.reasonEliminated && (
                      <div>
                        <span className="font-semibold text-[#B94A48]">Lý do loại bỏ: </span>
                        <span className="text-[#292927]">{entry.reasonEliminated}</span>
                      </div>
                    )}
                    {entry.changeFactor && (
                      <div className="sm:col-span-2 text-[#68645D]">
                        <strong>Yếu tố làm thay đổi suy nghĩ: </strong>
                        {entry.changeFactor}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex items-center gap-4 text-xs font-mono-num text-[#68645D]">
                    <span>Phân vân: {entry.hesitationLevel}/5</span>
                    <span>Tự tin: {entry.confidenceLevel}/5</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PROS/CONS COMPARISON */}
      {activeTab === 'compare' && (
        <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#292927]">
              So sánh ưu nhược điểm các ngành
            </h2>
            <p className="text-xs text-[#68645D] mt-1">
              Chọn 2–3 ngành để đặt cạnh nhau và tự viết thêm nhận xét cá nhân của riêng bạn.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pb-4 border-b border-[#EAE7E1]">
            {MAJORS_CATALOG.map((m) => {
              const selected = compareIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleCompareMajor(m.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    selected
                      ? 'bg-[#E8EEE5] border-[#758B72] text-[#405B46]'
                      : 'bg-white border-[#EAE7E1] text-[#68645D] hover:text-[#292927]'
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {compareIds.map((mId) => {
              const major = MAJORS_CATALOG.find((m) => m.id === mId);
              if (!major) return null;
              const note = comparisonNotes[mId] ?? {
                majorId: mId,
                customPros: '',
                customCons: '',
                personalFitNote: '',
              };

              const matchedCount = major.relatedSubjects.filter((s) =>
                workspace.profile.strongSubjects.includes(s)
              ).length;

              return (
                <div
                  key={mId}
                  className="p-5 rounded-xl border border-[#EAE7E1] bg-[#F7F5F0]/45 space-y-3 text-xs"
                >
                  <div className="font-display text-lg font-semibold text-[#292927]">
                    {major.name}
                  </div>
                  <div className="space-y-1.5 text-[#292927]">
                    <div>
                      <strong className="text-[#68645D]">Mức độ yêu thích:</strong>{' '}
                      {shortlistedMajorIds.includes(mId)
                        ? 'Đã lưu trong danh sách cân nhắc'
                        : 'Đang tham khảo'}
                    </div>
                    <div>
                      <strong className="text-[#68645D]">Năng lực phù hợp:</strong> Trùng{' '}
                      {matchedCount} môn thế mạnh ({major.relatedSubjects.slice(0, 3).join(', ')})
                    </div>
                    <div>
                      <strong className="text-[#68645D]">Điều kiện học tập:</strong>{' '}
                      {major.studyCondition}
                    </div>
                    <div>
                      <strong className="text-[#68645D]">Cơ hội nghề nghiệp:</strong>{' '}
                      {major.postGradJobs.slice(0, 2).join(', ')}
                    </div>
                    <div>
                      <strong className="text-[#68645D]">Điểm cần cân nhắc:</strong>{' '}
                      {major.careerOutlook}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EAE7E1] space-y-2">
                    <label className="block font-medium text-[#405B46]">
                      Ưu điểm theo góc nhìn của bạn:
                    </label>
                    <textarea
                      rows={2}
                      value={note.customPros}
                      onChange={(e) =>
                        saveComparisonNote(mId, { ...note, customPros: e.target.value })
                      }
                      placeholder="Ghi chú điều bạn thích ở ngành này..."
                      className="w-full p-2 bg-white border border-[#EAE7E1] rounded-lg text-xs"
                    />
                    <label className="block font-medium text-[#B94A48]">
                      Hạn chế / băn khoăn của bạn:
                    </label>
                    <textarea
                      rows={2}
                      value={note.customCons}
                      onChange={(e) =>
                        saveComparisonNote(mId, { ...note, customCons: e.target.value })
                      }
                      placeholder="Ghi chú điểm bạn còn ngần ngại..."
                      className="w-full p-2 bg-white border border-[#EAE7E1] rounded-lg text-xs"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CHOICE OVERLOAD DASHBOARD */}
      {activeTab === 'overload' && (
        <div className="space-y-6">
          {/* Max 4 highlighted metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DDD4C3] rounded-2xl p-5">
              <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#1B5E80]">
                <span>Phương án</span>
                <Layers className="w-4 h-4 text-[#1B5E80]" />
              </div>
              <div className="text-3xl font-mono-num font-extrabold text-[#1F1E1C] mt-1.5">
                {activeOptionsCount}
              </div>
            </div>
            <div className="bg-white border border-[#DDD4C3] rounded-2xl p-5">
              <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#853459]">
                <span>Thay đổi gần đây</span>
                <RefreshCw className="w-4 h-4 text-[#853459]" />
              </div>
              <div className="text-3xl font-mono-num font-extrabold text-[#1F1E1C] mt-1.5">
                {totalRecentChanges} <span className="text-sm font-bold text-[#767065]">lần</span>
              </div>
            </div>
            <div className="bg-[#FCE9E6] border border-[#C8433B]/40 rounded-2xl p-5">
              <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#C8433B]">
                <span>Phân vân TB</span>
                <HelpCircle className="w-4 h-4 text-[#C8433B]" />
              </div>
              <div className="text-3xl font-mono-num font-extrabold text-[#C8433B] mt-1.5">
                {avgHesitation}<span className="text-base">/5</span>
              </div>
            </div>
            <div className="bg-[#E0F2EA] border border-[#1E6B4B]/40 rounded-2xl p-5">
              <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B]">
                <span>Tự tin TB</span>
                <CheckCircle2 className="w-4 h-4 text-[#1E6B4B]" />
              </div>
              <div className="text-3xl font-mono-num font-extrabold text-[#144D35] mt-1.5">
                {avgConfidence}<span className="text-base">/5</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#292927]">
                Diễn biến quá trình ra quyết định theo thời gian
              </h2>
              <p className="text-xs text-[#68645D] mt-1">
                Tổng hợp từ số lượng phương án bạn lưu, tần suất điều chỉnh và mức độ tự tin bạn tự đánh giá trong nhật ký.
              </p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={overloadHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE7E1" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#68645D' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#68645D' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#EAE7E1',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="optionsCount"
                    name="Số phương án"
                    stroke="#242422"
                    strokeWidth={2.2}
                  />
                  <Line
                    type="monotone"
                    dataKey="hesitation"
                    name="Mức phân vân (1-5)"
                    stroke="#C2413B"
                    strokeWidth={2.2}
                  />
                  <Line
                    type="monotone"
                    dataKey="confidence"
                    name="Mức tự tin (1-5)"
                    stroke="#2F523A"
                    strokeWidth={2.2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F5F0] border border-[#EAE7E1] text-sm text-[#292927] leading-relaxed">
              {getNeutralOverloadReflection()}
            </div>
          </div>
        </div>
      )}

      {/* Modal for Create/Edit Journal Entry */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292927]/35">
          <form
            onSubmit={handleSubmitEntry}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white border border-[#EAE7E1] rounded-2xl p-6 shadow-lg space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EAE7E1] pb-3">
              <h3 className="font-display text-xl font-semibold text-[#292927]">
                {editingId ? 'Chỉnh sửa nhật ký' : 'Ghi chép quyết định mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-[#68645D] hover:text-[#292927]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Ngành học
                </label>
                <input
                  type="text"
                  required
                  value={formState.majorName}
                  onChange={(e) => setFormState({ ...formState, majorName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Trường đại học (nếu có)
                </label>
                <input
                  type="text"
                  value={formState.universityName}
                  onChange={(e) => setFormState({ ...formState, universityName: e.target.value })}
                  placeholder="Ví dụ: ĐH Kinh tế Quốc dân"
                  className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Phương thức xét tuyển
                </label>
                <input
                  type="text"
                  value={formState.methodLabel}
                  onChange={(e) => setFormState({ ...formState, methodLabel: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Trạng thái
                </label>
                <select
                  value={formState.status}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      status: e.target.value as JournalEntry['status'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg bg-white"
                >
                  <option value="Đang cân nhắc">Đang cân nhắc</option>
                  <option value="Ưu tiên">Ưu tiên</option>
                  <option value="Đã loại bỏ">Đã loại bỏ</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#292927] mb-1">
                Lý do lựa chọn
              </label>
              <textarea
                rows={2}
                value={formState.reasonChosen}
                onChange={(e) => setFormState({ ...formState, reasonChosen: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#292927] mb-1">
                Lý do loại bỏ (nếu đang loại bỏ)
              </label>
              <textarea
                rows={2}
                value={formState.reasonEliminated}
                onChange={(e) => setFormState({ ...formState, reasonEliminated: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#292927] mb-1">
                Yếu tố khiến bạn thay đổi quyết định
              </label>
              <input
                type="text"
                value={formState.changeFactor}
                onChange={(e) => setFormState({ ...formState, changeFactor: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#EAE7E1] rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Mức độ phân vân: {formState.hesitationLevel}/5
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formState.hesitationLevel}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      hesitationLevel: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                    })
                  }
                  className="w-full accent-[#B94A48]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1">
                  Mức độ tự tin: {formState.confidenceLevel}/5
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formState.confidenceLevel}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      confidenceLevel: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                    })
                  }
                  className="w-full accent-[#758B72]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#EAE7E1] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-medium border border-[#EAE7E1] rounded-lg text-[#68645D]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#B94A48] text-white rounded-lg"
              >
                Lưu ghi chép
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
