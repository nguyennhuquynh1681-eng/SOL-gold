import React, { useState } from 'react';
import { ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { BrandLogo } from './BrandLogo';

export function AuthScreen() {
  const { accounts, login, register, switchAccount } = useWorkspace();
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
    <div className="min-h-screen bg-[#F7F5F0] text-[#292927] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl bg-white border border-[#E2DDD3] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_12px_36px_-16px_rgba(36,36,34,0.14)]">
        {/* Left editorial panel */}
        <div className="lg:col-span-5 bg-[#E2ECE0]/75 border-b lg:border-b-0 lg:border-r border-[#D6E3D3] p-7 sm:p-9 flex flex-col justify-between relative">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#2F523A]" />
          <div>
            <BrandLogo />
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#292927] mt-7 leading-snug">
              Giảm quá tải khi lựa chọn phương thức xét tuyển đại học.
            </h1>
            <p className="text-sm text-[#68645D] mt-4 leading-relaxed">
              Không gian đồng hành giúp học sinh THPT hiểu rõ bản thân, thu hẹp phương án, mô phỏng kịch bản và lưu lại tiến trình quyết định trên cơ sở dữ liệu minh bạch.
            </p>
          </div>

          <div className="mt-7 space-y-4">
            <div className="overflow-hidden rounded-xl border border-[#EAE7E1] bg-white aspect-[4/3]">
              <img
                src="/src/assets/images/hero_study_desk_1796189880456.jpg"
                alt="Góc học tập yên tĩnh với sổ tay ghi chú kế hoạch xét tuyển"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-start gap-2.5 text-xs text-[#405B46] leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#758B72]" />
              <span>
                Hệ thống Demo đa tài khoản lưu tách biệt theo từng mã học sinh trên trình duyệt (mật khẩu băm SHA-256, kiến trúc sẵn sàng nâng cấp Firebase Auth & Firestore).
              </span>
            </div>
          </div>
        </div>

        {/* Right auth & account switcher panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-4 border-b border-[#EAE7E1] pb-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#292927]">
                {mode === 'login' ? 'Đăng nhập tài khoản' : 'Tạo tài khoản mới'}
              </h2>
              <p className="text-xs text-[#68645D] mt-1">
                {mode === 'login'
                  ? 'Tiếp tục hành trình xét tuyển được lưu riêng của bạn.'
                  : 'Sau khi đăng ký, bạn sẽ đi qua hướng dẫn nhanh 5 bước.'}
              </p>
            </div>

            <div className="flex items-center bg-[#F7F5F0] p-1 rounded-lg border border-[#EAE7E1] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-[#292927] shadow-xs'
                    : 'text-[#68645D] hover:text-[#292927]'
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
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-[#292927] shadow-xs'
                    : 'text-[#68645D] hover:text-[#292927]'
                }`}
              >
                Đăng ký
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#292927] mb-1.5">
                  Họ và tên học sinh
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Lê Bảo Ngọc"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#292927] mb-1.5">
                Email hoặc tên đăng nhập
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@student.edu.vn"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#292927] mb-1.5">
                Mật khẩu
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 4 ký tự"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE7E1] rounded-lg focus:outline-none focus:border-[#758B72]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#F6E6E3] border border-[#B94A48]/25 text-xs text-[#B94A48]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-[#C2413B] hover:bg-[#A6322D] text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-60 shadow-xs"
            >
              <span>{mode === 'login' ? 'Đăng nhập vào không gian cá nhân' : 'Đăng ký & Bắt đầu hướng dẫn'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Multi-account quick switcher */}
          <div className="mt-7 pt-6 border-t border-[#EAE7E1]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#68645D]">
                Chuyển đổi nhanh tài khoản trên thiết bị ({accounts.length})
              </span>
              <span className="text-xs text-[#68645D]">Mật khẩu demo: demo1234</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => switchAccount(acc.id)}
                  className="text-left p-3 rounded-xl border border-[#EAE7E1] hover:border-[#758B72] hover:bg-[#F7F5F0]/70 transition-colors flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-[#2F523A] text-white flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#292927] truncate">
                      {acc.fullName}
                    </div>
                    <div className="text-xs text-[#68645D] truncate">{acc.email}</div>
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
