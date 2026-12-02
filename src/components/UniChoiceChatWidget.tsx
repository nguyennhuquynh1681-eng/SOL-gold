import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { sendChatMessage } from '../services/aiService';

const QUICK_PROMPTS = [
  'Mình đang phân vân giữa các ngành đang lưu',
  'Nhận xét danh sách nguyện vọng hiện tại',
  'Tóm tắt quá trình quyết định của mình',
];

export function UniChoiceChatWidget() {
  const { workspace, aiStatus, chatOpen, setChatOpen, appendChatMessage, clearChatHistory } =
    useWorkspace();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatOpen, workspace?.chatHistory.length]);

  if (!workspace) return null;

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput('');
    setNotice(null);
    appendChatMessage({ role: 'user', content: trimmed });

    setLoading(true);
    try {
      const historyPayload = workspace.chatHistory.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await sendChatMessage(trimmed, historyPayload, workspace);
      appendChatMessage({
        role: 'assistant',
        content: res.reply,
        mode: res.mode,
      });
      if (res.notice) {
        setNotice(res.notice);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <>
      {!chatOpen && (
        <button
          type="button"
          data-tour="ai-chat"
          onClick={() => setChatOpen(true)}
          className="fixed bottom-5 right-5 z-40 px-4 py-3 bg-[#2E5A44] hover:bg-[#234735] text-white text-sm font-medium rounded-full shadow-lg inline-flex items-center gap-2 transition-transform hover:scale-[1.02]"
          aria-label="Mở UniChoice AI"
        >
          <MessageCircle className="w-4 h-4 text-[#E3EFE6]" />
          <span>Hỏi UniChoice AI</span>
        </button>
      )}

      {chatOpen && (
        <aside
          aria-label="UniChoice AI – Người đồng hành của bạn"
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[82vh] bg-white border border-[#EAE7E1] rounded-2xl shadow-xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-[#E1DCD0] bg-[#2E5A44] text-white flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">
                UniChoice AI – Người đồng hành
              </div>
              <div className="text-xs text-[#E2ECE0] truncate">
                {aiStatus.geminiConfigured
                  ? 'Kết nối Gemini · Chỉ dùng hồ sơ của bạn'
                  : 'Chế độ Demo nội bộ · Chỉ dùng hồ sơ của bạn'}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {workspace.chatHistory.length > 0 && (
                <button
                  type="button"
                  onClick={clearChatHistory}
                  title="Làm mới cuộc trò chuyện"
                  className="p-1.5 text-[#E2ECE0] hover:text-white rounded-lg"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Đóng cửa sổ chat"
                className="p-1.5 text-[#E2ECE0] hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {workspace.chatHistory.length === 0 ? (
              <div className="space-y-3 text-xs text-[#68645D] leading-relaxed">
                <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[#EAE7E1] text-[#292927]">
                  Chào {workspace.profile.fullName}! Mình có thể nhìn thấy hồ sơ, ngành đang cân nhắc, danh sách nguyện vọng và nhật ký hiện tại của riêng bạn để cùng phân tích — mình sẽ không quyết định thay bạn đâu.
                </div>
                <div className="space-y-1.5">
                  <div className="font-medium text-[#68645D]">Bạn có thể bắt đầu nhanh:</div>
                  {QUICK_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleSend(p)}
                      className="w-full text-left px-3 py-2 rounded-lg border border-[#EAE7E1] hover:border-[#758B72] hover:bg-[#F7F5F0]/60 text-[#292927] transition-colors"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              workspace.chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-[#292927] text-white'
                        : 'bg-[#F7F5F0] border border-[#EAE7E1] text-[#292927]'
                    }`}
                  >
                    {msg.content}
                    {msg.role === 'assistant' && msg.mode === 'demo' && (
                      <div className="mt-1.5 pt-1.5 border-t border-[#EAE7E1] text-[11px] text-[#68645D]">
                        Phản hồi từ Chế độ Demo nội bộ
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="text-xs text-[#68645D] italic">
                UniChoice AI đang xem lại dữ liệu hồ sơ của bạn...
              </div>
            )}

            {notice && (
              <div className="p-2.5 rounded-lg bg-[#F7F5F0] border border-[#EAE7E1] text-[11px] text-[#68645D]">
                {notice}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[#EAE7E1] bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về ngành học, nguyện vọng..."
              className="flex-1 min-w-0 px-3 py-2 text-sm border border-[#EAE7E1] rounded-xl focus:outline-none focus:border-[#758B72]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Gửi tin nhắn"
              className="p-2.5 bg-[#C8433B] hover:bg-[#A8322B] disabled:bg-[#E1DCD0] text-white rounded-xl transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
