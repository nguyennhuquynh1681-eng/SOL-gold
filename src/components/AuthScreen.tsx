import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { BrandLogo } from './BrandLogo';

export function AuthScreen() {
  const { accounts, login, register, switchAccount, setAuthOpen } = useWorkspace();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('minh.anh@student.edu.vn');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await login(email, password)
          : await register(fullName, email, password);
      if (!res.ok) {
        setError(res.error || 'Đã có lỗi xảy ra.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen text-[#1F1E1C] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_18px_48px_-18px_rgba(31,30,28,0.2)]">
        {/* Left editorial panel */}
        <div className="lg:col-span-5 bg-[#E0F2EA]/85 border-b lg:border-b-0 lg:border-r border-[#BDD9CB] p-7 sm:p-9 flex flex-col justify-between relative">
          <div className="absolute top-0 left-0 right-0 h-2 bg-[#1E6B4B]" />
          <div>
            <div className="flex items-center justify-between gap-3">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#BDD9CB] hover:border-[#1E6B4B] text-xs font-bold text-[#144D35] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Về Trang chủ</span>
              </button>
            </div>
            <div className="mt-7 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#C8433B]">
              Hệ thống hỗ trợ ra quyết định
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1E1C] mt-2 leading-snug">
              Giảm quá tải khi lựa chọn phương thức xét tuyển đại học.
            </h1>
            <p className="text-sm font-medium text-[#4E4A42] mt-4 leading-relaxed">
              Hiểu rõ bản thân, thu hẹp phương án, mô phỏng kịch bản và lưu lại tiến trình quyết định trên cơ sở dữ liệu minh bạch.
            </p>
          </div>

          <div className="mt-7 space-y-4">
            <div className="overflow-hidden rounded-xl border-2 border-white bg-white aspect-[4/3] shadow-sm">
              <img
                src="/src/assets/images/hero_study_desk_1796189880456.jpg"
                alt="Góc học tập yên tĩnh với sổ tay ghi chú kế hoạch xét tuyển"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-start gap-2.5 text-xs font-medium text-[#144D35] leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#1E6B4B]" />
              <span>
                Đa tài khoản lưu tách biệt theo từng mã học sinh trên thiết bị (băm mật khẩu SHA-256).
              </span>
            </div>
          </div>
        </div>

        {/* Right auth & account switcher panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-[#DDD4C3] pb-4 mb-6">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1E6B4B]">
                {mode === 'login' ? 'TRUY CẬP HỒ SƠ' : 'KHỞI TẠO KHÔNG GIAN'}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1E1C] mt-0.5">
                {mode === 'login' ? 'Đăng nhập tài khoản' : 'Tạo tài khoản mới'}
              </h2>
              <p className="text-xs font-medium text-[#4E4A42] mt-1">
                {mode === 'login'
                  ? 'Tiếp tục hành trình xét tuyển được lưu riêng của bạn.'
                  : 'Sau khi đăng ký, bạn sẽ đi qua hướng dẫn nhanh 3 bước.'}
              </p>
            </div>

            <div className="flex items-center bg-[#F5EFE3] p-1 rounded-xl border border-[#DDD4C3] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-[#1E6B4B] text-white shadow-xs'
                    : 'text-[#4E4A42] hover:text-[#1F1E1C]'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setEmail('');
                  setPassword('');
                }}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-[#1E6B4B] text-white shadow-xs'
                    : 'text-[#4E4A42] hover:text-[#1F1E1C]'
                }`}
              >
                Đăng ký
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1F1E1C] mb-1.5">
                  Họ và tên học sinh
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Lê Bảo Ngọc"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE]/60 border border-[#DDD4C3] rounded-lg focus:outline-none focus:border-[#1E6B4B] focus:bg-white"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1F1E1C] mb-1.5">
                Email hoặc tên đăng nhập
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@student.edu.vn"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE]/60 border border-[#DDD4C3] rounded-lg focus:outline-none focus:border-[#1E6B4B] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1F1E1C] mb-1.5">
                Mật khẩu
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 4 ký tự"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6EE]/60 border border-[#DDD4C3] rounded-lg focus:outline-none focus:border-[#1E6B4B] focus:bg-white"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#FCE9E6] border border-[#C8433B]/30 text-xs font-semibold text-[#C8433B]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-[#C8433B] hover:bg-[#A32F28] text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 shadow-sm"
            >
              <span>{mode === 'login' ? 'Đăng nhập vào không gian cá nhân' : 'Đăng ký & Bắt đầu hướng dẫn'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Multi-account quick switcher */}
          <div className="mt-7 pt-6 border-t border-[#DDD4C3]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4E4A42]">
                Chuyển nhanh tài khoản ({accounts.length})
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono-num font-bold text-[#C8433B]">
                  Mật khẩu: demo1234
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setFullName('');
                    setEmail('');
                    setPassword('');
                  }}
                  className="text-xs font-bold text-[#1E6B4B] hover:underline whitespace-nowrap"
                >
                  + Thêm tài khoản mới
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {accounts.map((acc, idx) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => switchAccount(acc.id)}
                  className="text-left p-3 rounded-xl border border-[#DDD4C3] bg-[#FAF6EE]/60 hover:border-[#1E6B4B] hover:bg-[#E0F2EA]/45 transition-colors flex items-center gap-3"
                >
                  <div
                    className={`w-9 h-9 rounded-full text-white flex items-center justify-center shrink-0 ${
                      idx % 2 === 0 ? 'bg-[#1E6B4B]' : 'bg-[#C8433B]'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#1F1E1C] truncate">
                      {acc.fullName}
                    </div>
                    <div className="text-xs text-[#4E4A42] truncate">{acc.email}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
