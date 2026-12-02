import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  Send,
  User,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { COUNSELOR_SCHEDULE, VIRTUAL_ROOMS, VirtualRoomConfig } from '../data/mockDataset';
import { sendVirtualRoomQuestion } from '../services/aiService';

export function SupportView() {
  const { workspace, aiStatus, appendRoomMessage, endRoomSession, toggleBookConsultation } =
    useWorkspace();

  const [activeTab, setActiveTab] = useState<'rooms' | 'schedule'>('rooms');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [questionInput, setQuestionInput] = useState('');
  const [sending, setSending] = useState(false);
  const [openDoc, setOpenDoc] = useState<VirtualRoomConfig['documents'][number] | null>(null);

  if (!workspace) return null;

  const activeRoom = VIRTUAL_ROOMS.find((r) => r.id === activeRoomId) ?? null;
  const activeSession = activeRoom ? workspace.virtualRoomSessions[activeRoom.id] : undefined;

  const handleAskInRoom = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || !activeRoom || sending) return;

    setQuestionInput('');
    appendRoomMessage(activeRoom.id, {
      sender: 'student',
      content: trimmed,
    });

    setSending(true);
    try {
      const res = await sendVirtualRoomQuestion({
        roomId: activeRoom.id,
        advisorName: activeRoom.advisorName,
        advisorRole: activeRoom.advisorRole,
        topic: activeRoom.topic,
        question: trimmed,
        workspace,
      });
      appendRoomMessage(activeRoom.id, {
        sender: 'advisor',
        content: res.reply,
        mode: res.mode,
      });
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAskInRoom(questionInput);
  };

  return (
    <div className="space-y-6">
      <header className="bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-[0_6px_24px_-12px_rgba(31,30,28,0.1)]">
        <div className="h-2 w-full bg-[#4B6E28]" />
        <div className="p-6 sm:p-7 bg-[#EAF3DF]/65 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            <svg
              width="76"
              height="76"
              viewBox="0 0 76 76"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block shrink-0"
            >
              <rect x="2" y="2" width="72" height="72" rx="18" fill="#FFFFFF" stroke="#B7CE9E" strokeWidth="1.5" />
              <rect x="16" y="20" width="32" height="22" rx="8" fill="#4B6E28" />
              <rect x="28" y="34" width="32" height="22" rx="8" fill="#C8433B" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="38" cy="45" r="2.2" fill="#FFFFFF" />
              <circle cx="44" cy="45" r="2.2" fill="#FFFFFF" />
              <circle cx="50" cy="45" r="2.2" fill="#FFFFFF" />
            </svg>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#4B6E28]">
                CHẶNG 05 · CỐ VẤN & ĐỒNG HÀNH
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1F1E1C] mt-1">
                Đồng hành cùng bạn
              </h1>
              <p className="text-sm font-medium text-[#4E4A42] mt-1">
                Phòng tư vấn ảo tương tác, đặt lịch gặp giáo viên và xem bộ tài liệu hướng dẫn.
              </p>
            </div>
          </div>

          <div className="flex items-center bg-white p-1.5 rounded-xl border border-[#DDD4C3] self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('rooms')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'rooms'
                  ? 'bg-[#4B6E28] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              Phòng tư vấn ảo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'schedule'
                  ? 'bg-[#4B6E28] text-white shadow-xs'
                  : 'text-[#4E4A42] hover:text-[#1F1E1C]'
              }`}
            >
              Lịch tư vấn & Tài liệu
            </button>
          </div>
        </div>
      </header>

      {/* TAB 1: VIRTUAL ROOM */}
      {activeTab === 'rooms' && !activeRoom && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white border border-[#DDD4C3] text-xs font-medium text-[#4E4A42]">
            Trong bản trình diễn này, các phòng tư vấn hoạt động qua hội thoại tương tác với nhân vật cố vấn mô phỏng (
            {aiStatus.geminiConfigured
              ? 'kết nối Gemini AI theo ngữ cảnh hồ sơ'
              : 'sử dụng kịch bản mô phỏng thông minh theo hồ sơ'}
            ).
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VIRTUAL_ROOMS.map((room) => (
              <article
                key={room.id}
                className="bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_4px_18px_-8px_rgba(31,30,28,0.1)]"
              >
                <div className="h-1.5 w-full bg-[#4B6E28]" />
                <div className="p-6 flex flex-col justify-between flex-1 space-y-5">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#DDD4C3] bg-[#FAF6EE] shrink-0">
                      <img
                        src={room.advisorAvatar}
                        alt={room.advisorName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#4B6E28]">
                        {room.topic}
                      </div>
                      <h2 className="font-display text-xl font-bold text-[#1F1E1C] leading-snug">
                        {room.title}
                      </h2>
                      <div className="text-xs font-semibold text-[#4E4A42]">
                        {room.advisorName} · {room.advisorRole}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#4E4A42] leading-relaxed line-clamp-2">
                    “{room.welcomeMessage}”
                  </p>

                  <div className="pt-3 border-t border-[#DDD4C3] flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4B6E28]">
                      {room.documents.length} tài liệu đính kèm
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveRoomId(room.id)}
                      className="px-4 py-2 bg-[#C8433B] hover:bg-[#A32F28] text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
                    >
                      Vào phòng tư vấn
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* INSIDE A 2D VIRTUAL ROOM */}
      {activeTab === 'rooms' && activeRoom && (
        <div className="bg-white border border-[#EAE7E1] rounded-2xl overflow-hidden">
          {/* Room Top Bar */}
          <div className="px-6 py-4 border-b border-[#EAE7E1] bg-[#F7F5F0]/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveRoomId(null)}
                className="p-2 rounded-lg border border-[#EAE7E1] bg-white text-[#292927] hover:border-[#758B72]"
                aria-label="Quay lại danh sách phòng"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <div className="text-xs text-[#758B72] font-medium">{activeRoom.topic}</div>
                <h2 className="font-display text-lg font-semibold text-[#292927]">
                  {activeRoom.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                endRoomSession(activeRoom.id);
                setActiveRoomId(null);
              }}
              className="px-3.5 py-2 text-xs font-medium border border-[#EAE7E1] bg-white hover:bg-[#F6E6E3] hover:text-[#B94A48] rounded-lg transition-colors"
            >
              Kết thúc phiên tư vấn
            </button>
          </div>

          {/* 2D Room Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Advisor & Room Documents */}
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#EAE7E1] p-6 space-y-6 bg-[#F7F5F0]/30">
              <div className="space-y-3">
                <div className="aspect-square max-w-[160px] rounded-2xl overflow-hidden border border-[#EAE7E1] bg-white">
                  <img
                    src={activeRoom.advisorAvatar}
                    alt={activeRoom.advisorName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#292927]">
                    {activeRoom.advisorName}
                  </h3>
                  <p className="text-xs text-[#68645D]">{activeRoom.advisorRole}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EAE7E1] space-y-2.5">
                <div className="text-xs font-semibold text-[#292927]">
                  Tài liệu trong phòng ({activeRoom.documents.length})
                </div>
                {activeRoom.documents.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setOpenDoc(doc)}
                    className="w-full text-left p-3 rounded-xl border border-[#EAE7E1] bg-white hover:border-[#758B72] transition-colors space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#292927]">
                      <FileText className="w-3.5 h-3.5 text-[#758B72] shrink-0" />
                      <span className="truncate">{doc.title}</span>
                    </div>
                    <div className="text-xs text-[#68645D] line-clamp-2">{doc.summary}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Interactive Dialogue */}
            <div className="lg:col-span-8 flex flex-col h-[540px]">
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {/* Initial advisor welcome */}
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-[#EAE7E1] shrink-0">
                    <img
                      src={activeRoom.advisorAvatar}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="max-w-[82%] p-3.5 rounded-2xl bg-[#F7F5F0] border border-[#EAE7E1] text-sm text-[#292927] leading-relaxed">
                    <div className="text-xs font-semibold text-[#405B46] mb-1">
                      {activeRoom.advisorName}
                    </div>
                    {activeRoom.welcomeMessage}
                  </div>
                </div>

                {/* Conversation history */}
                {activeSession?.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${
                      msg.sender === 'student' ? 'justify-end' : ''
                    }`}
                  >
                    {msg.sender === 'advisor' && (
                      <div className="w-8 h-8 rounded-full overflow-hidden border border-[#EAE7E1] shrink-0">
                        <img
                          src={activeRoom.advisorAvatar}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                        msg.sender === 'student'
                          ? 'bg-[#E8EEE5] border border-[#758B72]/35 text-[#292927]'
                          : 'bg-[#F7F5F0] border border-[#EAE7E1] text-[#292927]'
                      }`}
                    >
                      {msg.sender === 'advisor' && (
                        <div className="text-xs font-semibold text-[#405B46] mb-1">
                          {activeRoom.advisorName}{' '}
                          {msg.mode === 'demo' ? '· Phản hồi mô phỏng' : ''}
                        </div>
                      )}
                      {msg.content}
                    </div>
                    {msg.sender === 'student' && (
                      <div className="w-8 h-8 rounded-full bg-[#292927] text-white flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}

                {sending && (
                  <div className="text-xs text-[#68645D] italic pl-11">
                    {activeRoom.advisorName} đang soạn phản hồi...
                  </div>
                )}
              </div>

              {/* Quick questions + input */}
              <div className="p-4 border-t border-[#EAE7E1] bg-white space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {activeRoom.suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={sending}
                      onClick={() => handleAskInRoom(q)}
                      className="px-2.5 py-1.5 text-xs bg-[#F7F5F0] hover:bg-[#E8EEE5] border border-[#EAE7E1] rounded-lg text-[#292927] transition-colors text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleFormSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    placeholder="Đặt câu hỏi cho cố vấn trong phòng..."
                    className="flex-1 min-w-0 px-3.5 py-2.5 text-sm border border-[#EAE7E1] rounded-xl focus:outline-none focus:border-[#758B72]"
                  />
                  <button
                    type="submit"
                    disabled={sending || !questionInput.trim()}
                    className="px-4 py-2.5 bg-[#B94A48] hover:bg-[#a33e3c] disabled:bg-[#EAE7E1] text-white text-sm font-medium rounded-xl inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Đặt câu hỏi</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCHEDULE & RESOURCES */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#292927]">
              Lịch tư vấn giáo viên & cố vấn nhà trường
            </h2>
            <div className="space-y-3">
              {COUNSELOR_SCHEDULE.map((slot) => {
                const booked = workspace.bookedConsultations.includes(slot.id);
                return (
                  <div
                    key={slot.id}
                    className="p-4 rounded-xl border border-[#EAE7E1] bg-[#F7F5F0]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs text-[#758B72] font-medium flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{slot.time}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#292927]">{slot.title}</h3>
                      <div className="text-xs text-[#68645D]">
                        {slot.counselor} · {slot.format}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookConsultation(slot.id)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors shrink-0 inline-flex items-center gap-1.5 ${
                        booked
                          ? 'bg-[#E8EEE5] border-[#758B72] text-[#405B46]'
                          : 'bg-white border-[#EAE7E1] hover:border-[#758B72] text-[#292927]'
                      }`}
                    >
                      {booked && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{booked ? 'Đã ghi nhớ lịch' : 'Đặt lịch tham gia'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#EAE7E1] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#292927]">
              Góc chia sẻ sinh viên & Tài liệu
            </h2>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-4 rounded-xl bg-[#F7F5F0]/60 border border-[#EAE7E1] space-y-1.5">
                <div className="font-semibold text-[#292927]">
                  Minh Anh · Sinh viên năm 3 ĐH Bách khoa
                </div>
                <p className="text-[#68645D]">
                  “Đừng chỉ nhìn điểm chuẩn năm ngoái mà bỏ qua môn học chuyên ngành. Mình từng chọn lại danh sách nguyện vọng sau khi đọc kỹ chương trình đào tạo từng kỳ.”
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F5F0]/60 border border-[#EAE7E1] space-y-1.5">
                <div className="font-semibold text-[#292927]">
                  Quốc Bảo · Sinh viên Kinh tế Quốc dân
                </div>
                <p className="text-[#68645D]">
                  “Khi giữ khoảng 6 nguyện vọng chia đều 3 tầng Mơ ước – Phù hợp – An toàn, tuần cuối cùng trước khi chốt hồ sơ mình đỡ căng thẳng hơn hẳn.”
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Reader Modal */}
      {openDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292927]/35">
          <div className="w-full max-w-lg bg-white border border-[#EAE7E1] rounded-2xl p-6 shadow-lg space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAE7E1] pb-3">
              <div>
                <div className="text-xs text-[#758B72] font-medium">{openDoc.tag}</div>
                <h3 className="font-display text-xl font-semibold text-[#292927] mt-0.5">
                  {openDoc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                className="p-1.5 text-[#68645D] hover:text-[#292927]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#292927] whitespace-pre-line leading-relaxed">
              {openDoc.content}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setOpenDoc(null)}
                className="px-4 py-2 bg-[#292927] text-white text-xs font-medium rounded-lg"
              >
                Đóng tài liệu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
