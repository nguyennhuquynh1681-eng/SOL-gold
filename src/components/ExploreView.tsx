import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Search,
  X,
  ArrowRight,
  GitBranch,
  CheckCircle2,
  Layers,
  MapPin,
  Wallet,
  BookOpen,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { MAJORS_CATALOG, SUBJECT_OPTIONS } from '../data/mockDataset';
import { CareerNode, MajorProgram } from '../types';

export function ExploreView() {
  const { workspace, toggleShortlistMajor, setActiveNav } = useWorkspace();
  const [activeTab, setActiveTab] = useState<'library' | 'pathway'>('library');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('Tất cả');
  const [subjectFilter, setSubjectFilter] = useState<string>('Tất cả');
  const [regionFilter, setRegionFilter] = useState<string>('Tất cả');
  const [costFilter, setCostFilter] = useState<string>('Tất cả');
  const [onlySaved, setOnlySaved] = useState(false);

  // Detail modal
  const [selectedMajor, setSelectedMajor] = useState<MajorProgram | null>(null);

  // Pathway state
  const [pathwayMajorId, setPathwayMajorId] = useState<string>(
    workspace?.shortlistedMajorIds[0] || MAJORS_CATALOG[0].id
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  if (!workspace) return null;

  const groups = [
    'Tất cả',
    'Công nghệ & Kỹ thuật',
    'Kinh tế & Quản trị',
    'Ngôn ngữ & Truyền thông',
    'Khoa học Xã hội & Sức khỏe',
  ];

  const filteredMajors = useMemo(() => {
    return MAJORS_CATALOG.filter((m) => {
      if (onlySaved && !workspace.shortlistedMajorIds.includes(m.id)) return false;
      if (groupFilter !== 'Tất cả' && m.group !== groupFilter) return false;
      if (subjectFilter !== 'Tất cả' && !m.relatedSubjects.includes(subjectFilter)) return false;
      if (
        regionFilter !== 'Tất cả' &&
        !m.regions.includes(regionFilter as 'Miền Bắc' | 'Miền Trung' | 'Miền Nam')
      ) {
        return false;
      }
      if (costFilter !== 'Tất cả' && m.studyCondition !== costFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          m.name.toLowerCase().includes(q) ||
          m.intro.toLowerCase().includes(q) ||
          m.postGradJobs.some((j) => j.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [
    onlySaved,
    workspace.shortlistedMajorIds,
    groupFilter,
    subjectFilter,
    regionFilter,
    costFilter,
    searchQuery,
  ]);

  const computeMatchNote = (m: MajorProgram) => {
    const matchedSubjects = m.relatedSubjects.filter((s) =>
      workspace.profile.strongSubjects.includes(s)
    );
    const regionOk =
      workspace.profile.preferredRegion === 'Linh hoạt toàn quốc' ||
      m.regions.includes(
        workspace.profile.preferredRegion as 'Miền Bắc' | 'Miền Trung' | 'Miền Nam'
      );

    if (matchedSubjects.length >= 2 && regionOk) {
      return `Trùng ${matchedSubjects.length} môn thế mạnh (${matchedSubjects.join(', ')})`;
    }
    if (matchedSubjects.length === 1) {
      return `Liên quan môn thế mạnh: ${matchedSubjects[0]}`;
    }
    return 'Khám phá mở rộng ngoài môn thế mạnh hiện tại';
  };

  const pathwayMajor =
    MAJORS_CATALOG.find((m) => m.id === pathwayMajorId) ?? MAJORS_CATALOG[0];

  const activeNode: CareerNode =
    pathwayMajor.careerPathway.find((n) => n.id === selectedNodeId) ??
    pathwayMajor.careerPathway[0];

  return (
    <div className="space-y-6">
      <header className="bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(31,30,28,0.1)]">
        <div className="h-2 w-full bg-[#C26D18]" />
        <div className="p-6 sm:p-7 bg-[#FDF1DC]/60 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            <svg
              width="76"
              height="76"
              viewBox="0 0 76 76"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block shrink-0"
            >
              <rect x="2" y="2" width="72" height="72" rx="18" fill="#FFFFFF" stroke="#E8C58E" strokeWidth="1.5" />
              <circle cx="38" cy="38" r="22" fill="#FDF1DC" stroke="#C26D18" strokeWidth="1.8" />
              <path d="M38 20L44 38L38 56L32 38L38 20Z" fill="#C26D18" />
              <circle cx="38" cy="38" r="5" fill="#1E6B4B" stroke="#FFFFFF" strokeWidth="2" />
            </svg>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#C26D18]">
                CHẶNG 02 · KHÁM PHÁ & THU HẸP
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1F1E1C] mt-1">
                Khám phá ngành học
              </h1>
              <p className="text-sm font-medium text-[#4E4A42] mt-1">
                Lọc nhanh theo tổ hợp, học phí và xem Bản đồ nghề nghiệp thực tế sau tốt nghiệp.
              </p>
            </div>
          </div>

          <div className="flex items-center bg-white p-1.5 rounded-xl border border-[#DDD4C3] self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'library'
                  ? 'bg-[#C26D18] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              Thư viện ngành học
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pathway')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'pathway'
                  ? 'bg-[#C26D18] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              Bản đồ nghề nghiệp
            </button>
          </div>
        </div>
      </header>

      {activeTab === 'library' && (
        <div className="space-y-6">
          {/* Calm filter bar with icons */}
          <div className="bg-white border border-[#E1DCD0] rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8A857B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm ngành, nghề..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[#E1DCD0] rounded-lg focus:outline-none focus:border-[#2E5A44]"
                />
              </div>

              <div className="relative">
                <Layers className="w-3.5 h-3.5 text-[#6A8D73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  aria-label="Lọc theo nhóm ngành"
                  className="w-full pl-8 pr-2.5 py-2 text-xs sm:text-sm border border-[#E1DCD0] rounded-lg bg-white focus:outline-none focus:border-[#2E5A44]"
                >
                  {groups.map((g) => (
                    <option key={g} value={g}>
                      {g === 'Tất cả' ? 'Tất cả nhóm ngành' : g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <BookOpen className="w-3.5 h-3.5 text-[#6A8D73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  aria-label="Lọc theo môn học liên quan"
                  className="w-full pl-8 pr-2.5 py-2 text-xs sm:text-sm border border-[#E1DCD0] rounded-lg bg-white focus:outline-none focus:border-[#2E5A44]"
                >
                  <option value="Tất cả">Tất cả môn</option>
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-[#C8433B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  aria-label="Lọc theo khu vực"
                  className="w-full pl-8 pr-2.5 py-2 text-xs sm:text-sm border border-[#E1DCD0] rounded-lg bg-white focus:outline-none focus:border-[#2E5A44]"
                >
                  <option value="Tất cả">Toàn quốc</option>
                  <option value="Miền Bắc">Miền Bắc</option>
                  <option value="Miền Trung">Miền Trung</option>
                  <option value="Miền Nam">Miền Nam</option>
                </select>
              </div>

              <div className="relative">
                <Wallet className="w-3.5 h-3.5 text-[#C8433B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={costFilter}
                  onChange={(e) => setCostFilter(e.target.value)}
                  aria-label="Lọc theo mức học phí"
                  className="w-full pl-8 pr-2.5 py-2 text-xs sm:text-sm border border-[#E1DCD0] rounded-lg bg-white focus:outline-none focus:border-[#2E5A44]"
                >
                  <option value="Tất cả">Mọi mức học phí</option>
                  <option value="Công lập tiêu chuẩn (25–45 triệu/năm)">25–45 triệu/năm</option>
                  <option value="Trung bình – Khá (45–75 triệu/năm)">45–75 triệu/năm</option>
                  <option value="Chất lượng cao / Quốc tế (75–130+ triệu/năm)">75–130+ triệu/năm</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EAE7E1]">
              <div className="text-xs text-[#68645D]">
                Hiển thị {filteredMajors.length} ngành học · Đang lưu cân nhắc:{' '}
                <strong className="text-[#292927]">{workspace.shortlistedMajorIds.length}</strong>
              </div>
              <button
                type="button"
                onClick={() => setOnlySaved((v) => !v)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  onlySaved
                    ? 'bg-[#E3EFE6] border-[#6A8D73] text-[#2E5A44]'
                    : 'bg-white border-[#E1DCD0] text-[#5C5850] hover:text-[#242422]'
                }`}
              >
                {onlySaved ? 'Đang lọc: Ngành đã lưu' : 'Chỉ xem ngành đã lưu'}
              </button>
            </div>
          </div>

          {/* Majors grid */}
          {filteredMajors.length === 0 ? (
            <div className="bg-white border border-[#E1DCD0] rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-[#5C5850]">
                Không tìm thấy ngành học nào khớp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setGroupFilter('Tất cả');
                  setSubjectFilter('Tất cả');
                  setRegionFilter('Tất cả');
                  setCostFilter('Tất cả');
                  setOnlySaved(false);
                }}
                className="px-4 py-2 text-xs font-medium border border-[#E1DCD0] hover:border-[#2E5A44] rounded-lg text-[#242422]"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMajors.map((major) => {
                const isSaved = workspace.shortlistedMajorIds.includes(major.id);
                return (
                  <article
                    key={major.id}
                    className={`bg-white border rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_4px_18px_-8px_rgba(31,30,28,0.1)] transition-colors ${
                      isSaved ? 'border-[#1E6B4B]' : 'border-[#DDD4C3]'
                    }`}
                  >
                    <div className={`h-1.5 w-full ${isSaved ? 'bg-[#1E6B4B]' : 'bg-[#C26D18]'}`} />
                    <div className="p-6 flex flex-col justify-between flex-1 space-y-4">
                      <div className="space-y-2.5">
                        {/* Scannable uppercase group kicker */}
                        <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#C26D18]">
                          <span className="inline-flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5" />
                            <span>{major.group}</span>
                          </span>
                          {isSaved && (
                            <span className="text-[#1E6B4B] font-extrabold">· ĐANG CÂN NHẮC</span>
                          )}
                        </div>

                        <h2 className="font-display text-2xl font-bold text-[#1F1E1C] leading-snug">
                          {major.name}
                        </h2>

                        {/* Scannable 2-fact key grid */}
                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                          <div className="bg-[#FAF6EE] border border-[#DDD4C3] rounded-xl px-3 py-2">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#767065]">
                              TỔ HỢP CHÍNH
                            </div>
                            <div className="text-xs font-mono-num font-bold text-[#1F1E1C] mt-0.5 truncate">
                              {major.subjectCombos.join(', ')}
                            </div>
                          </div>
                          <div className="bg-[#FAF6EE] border border-[#DDD4C3] rounded-xl px-3 py-2">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#767065]">
                              HỌC PHÍ DỰ KIẾN
                            </div>
                            <div className="text-xs font-bold text-[#C8433B] mt-0.5 truncate">
                              {major.studyCondition.replace(/^[^(]+\(([^)]+)\)$/, '$1')}
                            </div>
                          </div>
                        </div>

                        <p className="text-sm text-[#4E4A42] leading-relaxed line-clamp-2">
                          {major.intro}
                        </p>

                        <div className="text-xs text-[#1E6B4B] font-bold">
                          {computeMatchNote(major)}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#DDD4C3] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedMajor(major)}
                          className="px-3.5 py-2 text-xs font-bold border border-[#DDD4C3] hover:border-[#C26D18] text-[#1F1E1C] rounded-lg transition-colors"
                        >
                          Xem chi tiết
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPathwayMajorId(major.id);
                              setSelectedNodeId(null);
                              setActiveTab('pathway');
                            }}
                            className="px-3 py-2 text-xs font-bold text-[#4E4A42] hover:text-[#C26D18] inline-flex items-center gap-1"
                          >
                            <GitBranch className="w-3.5 h-3.5" />
                            <span>Lộ trình</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleShortlistMajor(major.id)}
                            className={`px-3.5 py-2 text-xs font-bold rounded-lg border transition-colors inline-flex items-center gap-1.5 ${
                              isSaved
                                ? 'bg-[#1E6B4B] border-[#1E6B4B] text-white'
                                : 'bg-white border-[#DDD4C3] hover:border-[#C26D18] text-[#1F1E1C]'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <BookmarkCheck className="w-3.5 h-3.5" />
                                <span>Đã lưu</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-3.5 h-3.5" />
                                <span>Cân nhắc</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'pathway' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE7E1] pb-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#292927]">
                  Bản đồ nghề nghiệp (Career Pathway Map)
                </h2>
                <p className="text-xs text-[#68645D] mt-1">
                  Nhấn vào từng vị trí công việc để hiểu thực tế ngành học dẫn tới những vai trò nào sau tốt nghiệp.
                </p>
              </div>
              <select
                value={pathwayMajor.id}
                onChange={(e) => {
                  setPathwayMajorId(e.target.value);
                  setSelectedNodeId(null);
                }}
                aria-label="Chọn ngành học cho bản đồ nghề nghiệp"
                className="px-3.5 py-2 text-sm border border-[#EAE7E1] rounded-lg bg-white focus:outline-none focus:border-[#758B72]"
              >
                {MAJORS_CATALOG.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Interactive branched tree */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                {(['Ngành học', 'Hướng đi cốt lõi', 'Vị trí chuyên sâu'] as const).map(
                  (stageName) => {
                    const stageNodes = pathwayMajor.careerPathway.filter(
                      (n) => n.stage === stageName
                    );
                    if (stageNodes.length === 0) return null;
                    return (
                      <div key={stageName} className="space-y-2">
                        <div className="text-xs font-medium text-[#68645D]">{stageName}</div>
                        <div className="flex flex-wrap gap-2.5">
                          {stageNodes.map((node) => {
                            const selected = activeNode.id === node.id;
                            const parentNode = node.parentId
                              ? pathwayMajor.careerPathway.find((p) => p.id === node.parentId)
                              : null;
                            return (
                              <button
                                key={node.id}
                                type="button"
                                onClick={() => setSelectedNodeId(node.id)}
                                className={`text-left px-4 py-3 rounded-xl border transition-colors min-w-[180px] flex-1 ${
                                  selected
                                    ? 'bg-[#2F523A] border-[#2F523A] text-white shadow-xs'
                                    : 'bg-[#FCFBF8] border-[#E2DDD3] text-[#242422] hover:border-[#2F523A]'
                                }`}
                              >
                                <div className="text-sm font-semibold">{node.title}</div>
                                {parentNode && (
                                  <div className={`text-xs mt-0.5 ${selected ? 'text-[#E2ECE0]' : 'text-[#5C5850]'}`}>
                                    Từ: {parentNode.title}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              {/* Selected node details */}
              <div className="lg:col-span-5 p-5 rounded-xl bg-[#F7F5F0]/65 border border-[#EAE7E1] space-y-4">
                <div>
                  <div className="text-xs font-medium text-[#758B72]">{activeNode.stage}</div>
                  <h3 className="font-display text-xl font-semibold text-[#292927] mt-1">
                    {activeNode.title}
                  </h3>
                  <p className="text-sm text-[#292927]/85 mt-2 leading-relaxed">
                    {activeNode.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EAE7E1] space-y-2">
                  <div className="text-xs font-semibold text-[#292927]">
                    Công việc hằng ngày tiêu biểu
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#68645D]">
                    {activeNode.dailyTasks.map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#758B72] shrink-0 mt-0.5" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#EAE7E1] space-y-1.5">
                  <div className="text-xs font-semibold text-[#292927]">Năng lực cần có</div>
                  <div className="text-xs text-[#68645D]">
                    {activeNode.requiredSkills.join(' · ')}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EAE7E1] space-y-1">
                  <div className="text-xs font-semibold text-[#292927]">Môi trường làm việc</div>
                  <div className="text-xs text-[#68645D]">{activeNode.workEnvironment}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveNav('admission-lab')}
              className="px-4 py-2.5 bg-[#B94A48] hover:bg-[#a33e3c] text-white text-sm font-medium rounded-lg inline-flex items-center gap-2"
            >
              <span>Mô phỏng xét tuyển tại Admission Lab</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Major Detail Modal (Progressive Disclosure) */}
      {selectedMajor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292927]/35">
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white border border-[#EAE7E1] rounded-2xl p-6 sm:p-8 shadow-lg space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAE7E1] pb-4">
              <div>
                <div className="text-xs text-[#68645D]">
                  {selectedMajor.group} · Tổ hợp {selectedMajor.subjectCombos.join(', ')} ·{' '}
                  {selectedMajor.regions.join(', ')}
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#292927] mt-1">
                  {selectedMajor.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMajor(null)}
                className="p-1.5 text-[#68645D] hover:text-[#292927]"
                aria-label="Đóng chi tiết"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-[#292927] leading-relaxed">
              <div>
                <h3 className="text-xs font-semibold text-[#68645D] mb-1">Giới thiệu ngành học</h3>
                <p>{selectedMajor.intro}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EAE7E1]">
                <div>
                  <h3 className="text-xs font-semibold text-[#68645D] mb-1.5">Môn học tiêu biểu</h3>
                  <ul className="space-y-1 text-xs text-[#292927]">
                    {selectedMajor.typicalSubjects.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#68645D] mb-1.5">Năng lực cần thiết</h3>
                  <ul className="space-y-1 text-xs text-[#292927]">
                    {selectedMajor.requiredSkills.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EAE7E1]">
                <div>
                  <h3 className="text-xs font-semibold text-[#68645D] mb-1.5">Công việc sau tốt nghiệp</h3>
                  <ul className="space-y-1 text-xs text-[#292927]">
                    {selectedMajor.postGradJobs.map((j) => (
                      <li key={j}>• {j}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-[#68645D] mb-1.5">Lĩnh vực làm việc</h3>
                  <ul className="space-y-1 text-xs text-[#292927]">
                    {selectedMajor.workFields.map((w) => (
                      <li key={w}>• {w}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F5F0] border border-[#EAE7E1]">
                <h3 className="text-xs font-semibold text-[#292927] mb-1">
                  Triển vọng & Lưu ý thực tế
                </h3>
                <p className="text-xs text-[#68645D] leading-relaxed">
                  {selectedMajor.careerOutlook}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAE7E1] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleShortlistMajor(selectedMajor.id)}
                className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors inline-flex items-center gap-1.5 ${
                  workspace.shortlistedMajorIds.includes(selectedMajor.id)
                    ? 'bg-[#E8EEE5] border-[#758B72] text-[#405B46]'
                    : 'bg-white border-[#EAE7E1] text-[#292927]'
                }`}
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>
                  {workspace.shortlistedMajorIds.includes(selectedMajor.id)
                    ? 'Đã lưu vào danh sách cân nhắc'
                    : 'Lưu vào danh sách cân nhắc'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedMajor(null);
                  setActiveNav('admission-lab');
                }}
                className="px-4 py-2 bg-[#B94A48] hover:bg-[#a33e3c] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5"
              >
                <span>Thử mô phỏng ở Admission Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
