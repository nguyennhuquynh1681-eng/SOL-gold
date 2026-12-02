import React, { useState } from 'react';
import {
  Home,
  User,
  Compass,
  FlaskConical,
  BookOpen,
  MessageSquareHeart,
  LogOut,
  Settings,
  HelpCircle,
  Users,
  Menu,
  X,
  RotateCcw,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { NavSection } from '../types';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  tourId: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Trang chủ', tourId: 'dashboard', icon: Home },
  { id: 'profile', label: 'Hồ sơ của tôi', tourId: 'profile', icon: User },
  { id: 'explore', label: 'Khám phá', tourId: 'explore', icon: Compass },
  { id: 'admission-lab', label: 'Admission Lab', tourId: 'admission-lab', icon: FlaskConical },
  { id: 'journal', label: 'Nhật ký quyết định', tourId: 'decision-journal', icon: BookOpen },
  { id: 'support', label: 'Đồng hành', tourId: 'support', icon: MessageSquareHeart },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeAccount,
    accounts,
    activeNav,
    setActiveNav,
    switchAccount,
    logout,
    replayOnboarding,
    tourDrawerOpen,
    setTourDrawerOpen,
    startProductTour,
  } = useWorkspace();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);

  const isMobileDrawerVisible = mobileMenuOpen || tourDrawerOpen;

  const handleNavClick = (id: NavSection) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    setTourDrawerOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 bg-[#FBF9F4] border-r border-[#E1DCD0]">
      <div>
        <div className="px-2 py-2 mb-6 flex items-center justify-between">
          <div data-tour="brand-logo" className="rounded-xl p-1 -m-1">
            <BrandLogo />
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
            }}
            className="lg:hidden p-1.5 text-[#59554D] hover:text-[#242422]"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1.5" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                data-tour={item.tourId}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2E5A44] text-white shadow-xs'
                    : 'text-[#59554D] hover:bg-[#E3EFE6]/65 hover:text-[#242422]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E3EFE6]' : 'text-[#6A8D73]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Account area */}
      <div className="pt-4 border-t border-[#EAE7E1] space-y-2">
        <div className="px-2 py-1.5">
          <div className="text-sm font-medium text-[#292927] truncate">
            {activeAccount?.fullName}
          </div>
          <div className="text-xs text-[#68645D] truncate">{activeAccount?.email}</div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setAccountModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-[#68645D] hover:text-[#292927] bg-[#F7F5F0] rounded-lg transition-colors whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
            <span>Tài khoản</span>
          </button>
          <button
            type="button"
            onClick={() => setGuideModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-[#68645D] hover:text-[#292927] bg-[#F7F5F0] rounded-lg transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Hướng dẫn</span>
          </button>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#C2413B] bg-[#FBECE9]/70 hover:bg-[#FBECE9] rounded-lg transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#292927] flex flex-col lg:flex-row">
      {/* Mobile compact header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#EAE7E1] px-4 py-3 flex items-center justify-between">
        <BrandLogo />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-lg border border-[#EAE7E1] text-[#292927]"
          aria-label="Mở menu điều hướng"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileDrawerVisible && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#242422]/30"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
            }}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main viewport */}
      <main className="flex-1 min-w-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10 pb-24">
          {children}
        </div>
      </main>

      {/* Account & Settings Modal */}
      {accountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292927]/35">
          <div className="w-full max-w-md bg-white border border-[#EAE7E1] rounded-2xl p-6 shadow-lg space-y-5">
            <div className="flex items-center justify-between border-b border-[#EAE7E1] pb-3">
              <h3 className="font-display text-xl font-semibold text-[#292927]">
                Tài khoản & Cài đặt
              </h3>
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                className="p-1.5 text-[#68645D] hover:text-[#292927]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[#68645D]">Đang đăng nhập</div>
              <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[#EAE7E1]">
                <div className="text-sm font-semibold text-[#292927]">{activeAccount?.fullName}</div>
                <div className="text-xs text-[#68645D]">{activeAccount?.email}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#68645D]">
                <Users className="w-3.5 h-3.5" />
                <span>Chuyển đổi nhanh sang tài khoản khác</span>
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {accounts
                  .filter((a) => a.id !== activeAccount?.id)
                  .map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        switchAccount(acc.id);
                        setAccountModalOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg border border-[#EAE7E1] hover:border-[#758B72] hover:bg-[#F7F5F0] transition-colors"
                    >
                      <div className="text-sm font-medium text-[#292927]">{acc.fullName}</div>
                      <div className="text-xs text-[#68645D]">{acc.email}</div>
                    </button>
                  ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E1DCD0] space-y-2">
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false);
                  startProductTour();
                }}
                className="w-full py-2.5 px-4 bg-[#E3EFE6]/70 border border-[#6A8D73]/50 hover:bg-[#E3EFE6] rounded-lg text-sm font-medium text-[#2E5A44] flex items-center justify-center gap-2 transition-colors"
              >
                <Compass className="w-4 h-4 text-[#2E5A44]" />
                <span>Xem lại hướng dẫn sử dụng</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false);
                  replayOnboarding();
                }}
                className="w-full py-2.5 px-4 border border-[#E1DCD0] hover:border-[#6A8D73] rounded-lg text-sm font-medium text-[#242422] flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-[#6A8D73]" />
                <span>Xem lại giới thiệu lần đầu</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false);
                  logout();
                }}
                className="w-full py-2.5 px-4 bg-[#FAE8E5] hover:bg-[#f6dad5] rounded-lg text-sm font-medium text-[#C8433B] flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất / Tạo tài khoản mới</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Guide Modal */}
      {guideModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292927]/35">
          <div className="w-full max-w-lg bg-white border border-[#EAE7E1] rounded-2xl p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAE7E1] pb-3">
              <h3 className="font-display text-xl font-semibold text-[#292927]">
                Hướng dẫn sử dụng Smart UniChoice
              </h3>
              <button
                type="button"
                onClick={() => setGuideModalOpen(false)}
                className="p-1.5 text-[#68645D] hover:text-[#292927]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#292927] leading-relaxed">
              <p className="text-[#68645D]">
                Smart UniChoice hoạt động theo chu trình 5 bước bình tĩnh, không ép buộc hoàn thành mọi thứ cùng lúc:
              </p>
              <ol className="space-y-2 list-decimal list-inside text-xs sm:text-sm">
                <li>
                  <strong>Hồ sơ của tôi:</strong> Nhập từng phần điểm học tập, sở thích hoặc làm khảo sát định hướng ngắn.
                </li>
                <li>
                  <strong>Khám phá:</strong> Lọc thư viện ngành học và xem Bản đồ nghề nghiệp để biết công việc thực tế sau tốt nghiệp.
                </li>
                <li>
                  <strong>Admission Lab:</strong> Chuẩn hóa điểm, thử kịch bản điểm số, cân đối 5–10 nguyện vọng và kiểm tra cảnh báo rủi ro.
                </li>
                <li>
                  <strong>Nhật ký quyết định:</strong> Ghi lại lý do chọn hoặc loại bỏ một phương án để hiểu sự thay đổi của bản thân.
                </li>
                <li>
                  <strong>Đồng hành:</strong> Trao đổi tại Phòng tư vấn ảo hoặc nhấn "Hỏi UniChoice AI" ở góc màn hình.
                </li>
              </ol>
              <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[#EAE7E1] text-xs text-[#68645D]">
                Lưu ý: Các con số có nhãn "Minh họa" hoặc "Tham khảo" chỉ nhằm hỗ trợ mô phỏng chiến lược. Khi đăng ký chính thức, bạn hãy đối chiếu lại tại Trung tâm kiểm chứng dữ liệu và đề án tuyển sinh của trường.
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setGuideModalOpen(false);
                  startProductTour();
                }}
                className="px-4 py-2 bg-[#E3EFE6] border border-[#6A8D73]/50 hover:bg-[#d5e7d9] text-[#2E5A44] text-sm font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors"
              >
                <Compass className="w-4 h-4" />
                <span>Xem lại hướng dẫn từng bước</span>
              </button>
              <button
                type="button"
                onClick={() => setGuideModalOpen(false)}
                className="px-4 py-2 bg-[#242422] hover:bg-[#3a3a37] text-white text-sm font-medium rounded-lg transition-colors"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
