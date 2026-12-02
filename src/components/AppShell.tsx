import React, { useState } from 'react';
import {
  Home,
  User,
  Compass,
  FlaskConical,
  BookOpen,
  MessageSquareHeart,
  LogOut,
  ArrowLeftRight,
  HelpCircle,
  Users,
  Menu,
  X,
  RotateCcw,
  UserPlus,
  Check,
  LogIn,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { NavSection } from '../types';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  shortDesc: string;
  tourId: string;
  icon: React.ComponentType<{ className?: string }>;
  activeBg: string;
  hoverBg: string;
  badgeBg: string;
  badgeText: string;
}[] = [
  {
    id: 'home',
    label: 'Trang chủ',
    shortDesc: 'TỔNG QUAN & GỢI Ý',
    tourId: 'dashboard',
    icon: Home,
    activeBg: 'bg-[#C8433B] text-white shadow-sm',
    hoverBg: 'hover:bg-[#FCE9E6]/80',
    badgeBg: 'bg-[#FCE9E6]',
    badgeText: 'text-[#C8433B]',
  },
  {
    id: 'profile',
    label: 'Hồ sơ của tôi',
    shortDesc: 'ĐIỂM & ĐỊNH HƯỚNG',
    tourId: 'profile',
    icon: User,
    activeBg: 'bg-[#1E6B4B] text-white shadow-sm',
    hoverBg: 'hover:bg-[#E0F2EA]/80',
    badgeBg: 'bg-[#E0F2EA]',
    badgeText: 'text-[#1E6B4B]',
  },
  {
    id: 'explore',
    label: 'Khám phá',
    shortDesc: 'NGÀNH & NGHỀ NGHIỆP',
    tourId: 'explore',
    icon: Compass,
    activeBg: 'bg-[#C26D18] text-white shadow-sm',
    hoverBg: 'hover:bg-[#FDF1DC]/90',
    badgeBg: 'bg-[#FDF1DC]',
    badgeText: 'text-[#C26D18]',
  },
  {
    id: 'admission-lab',
    label: 'Admission Lab',
    shortDesc: 'MÔ PHỎNG & NGUYỆN VỌNG',
    tourId: 'admission-lab',
    icon: FlaskConical,
    activeBg: 'bg-[#1B5E80] text-white shadow-sm',
    hoverBg: 'hover:bg-[#E0EFF7]/90',
    badgeBg: 'bg-[#E0EFF7]',
    badgeText: 'text-[#1B5E80]',
  },
  {
    id: 'journal',
    label: 'Nhật ký quyết định',
    shortDesc: 'GHI CHÉP & SO SÁNH',
    tourId: 'decision-journal',
    icon: BookOpen,
    activeBg: 'bg-[#853459] text-white shadow-sm',
    hoverBg: 'hover:bg-[#F6E5EE]/85',
    badgeBg: 'bg-[#F6E5EE]',
    badgeText: 'text-[#853459]',
  },
  {
    id: 'support',
    label: 'Đồng hành',
    shortDesc: 'PHÒNG TƯ VẤN & TÀI LIỆU',
    tourId: 'support',
    icon: MessageSquareHeart,
    activeBg: 'bg-[#4B6E28] text-white shadow-sm',
    hoverBg: 'hover:bg-[#EAF3DF]/85',
    badgeBg: 'bg-[#EAF3DF]',
    badgeText: 'text-[#4B6E28]',
  },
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
    setAuthOpen,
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
    <div className="flex flex-col h-full justify-between p-4 bg-[#FAF6EE] border-r border-[#DDD4C3]">
      <div>
        <div className="px-2 py-2 mb-5 flex items-center justify-between border-b border-[#DDD4C3]/70 pb-4">
          <div data-tour="brand-logo" className="rounded-xl p-1 -m-1">
            <BrandLogo />
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
            }}
            className="lg:hidden p-1.5 text-[#4E4A42] hover:text-[#1F1E1C]"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-2 mb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#767065]">
          Hành trình xét tuyển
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
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-all whitespace-nowrap ${
                  active
                    ? item.activeBg
                    : `text-[#1F1E1C] ${item.hoverBg}`
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    active ? 'bg-white/20 text-white' : `${item.badgeBg} ${item.badgeText}`
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold leading-tight truncate">{item.label}</div>
                  <div
                    className={`text-[9.5px] font-bold uppercase tracking-wider mt-0.5 truncate ${
                      active ? 'text-white/85' : 'text-[#767065]'
                    }`}
                  >
                    {item.shortDesc}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Account & Tour area */}
      <div className="pt-4 border-t border-[#DDD4C3] space-y-2.5">
        {activeAccount ? (
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
              setAccountModalOpen(true);
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl bg-white border border-[#DDD4C3] hover:border-[#1E6B4B] hover:bg-[#E0F2EA]/40 transition-colors group"
            title="Nhấn để chuyển đổi tài khoản khác"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E6B4B]">
                Tài khoản đang mở
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#C8433B] group-hover:underline">
                <ArrowLeftRight className="w-3 h-3" />
                Đổi
              </span>
            </div>
            <div className="text-sm font-bold text-[#1F1E1C] truncate mt-0.5">
              {activeAccount.fullName}
            </div>
            <div className="text-xs text-[#4E4A42] truncate">{activeAccount.email}</div>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
              setAuthOpen(true);
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl bg-white border border-[#DDD4C3] hover:border-[#1E6B4B] hover:bg-[#E0F2EA]/40 transition-colors group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#767065]">
                Chưa đăng nhập
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1E6B4B] group-hover:underline">
                <LogIn className="w-3 h-3" />
                Đăng nhập
              </span>
            </div>
            <div className="text-sm font-bold text-[#1F1E1C] truncate mt-0.5">
              Không có tài khoản
            </div>
            <div className="text-xs text-[#4E4A42] truncate">
              Dữ liệu tạm trên trình duyệt
            </div>
          </button>
        )}

        <div className="grid grid-cols-2 gap-1.5">
          {activeAccount ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTourDrawerOpen(false);
                setAccountModalOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-bold text-[#144D35] hover:bg-[#d2ebdf] bg-[#E0F2EA] border border-[#9ACBB5] rounded-lg transition-colors whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[#1E6B4B] shrink-0" />
              <span>Đổi tài khoản</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTourDrawerOpen(false);
                setAuthOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-bold text-[#144D35] hover:bg-[#d2ebdf] bg-[#E0F2EA] border border-[#9ACBB5] rounded-lg transition-colors whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 text-[#1E6B4B] shrink-0" />
              <span>Đăng nhập</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
              startProductTour();
            }}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-bold text-[#8B4A09] hover:bg-[#fbe6c2] bg-[#FDF1DC] border border-[#E8C58E] rounded-lg transition-colors whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5 text-[#C26D18] shrink-0" />
            <span>Tour 9 bước</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
              setGuideModalOpen(true);
            }}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-bold text-[#1F1E1C] hover:bg-[#EFE8DA] bg-white border border-[#DDD4C3] rounded-lg transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#4E4A42] shrink-0" />
            <span>Tóm tắt</span>
          </button>
          {activeAccount ? (
            <button
              type="button"
              onClick={logout}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-bold text-[#C8433B] bg-[#FCE9E6] hover:bg-[#f8d7d2] rounded-lg transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Đăng xuất</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTourDrawerOpen(false);
                setAccountModalOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-bold text-[#1F1E1C] hover:bg-[#EFE8DA] bg-white border border-[#DDD4C3] rounded-lg transition-colors whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[#C8433B] shrink-0" />
              <span>Tài khoản</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-[#1F1E1C] flex flex-col lg:flex-row">
      {/* Mobile / narrow viewport compact header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#FAF6EE]/95 backdrop-blur-xs border-b border-[#DDD4C3] px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
        <BrandLogo />
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={startProductTour}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FDF1DC] border border-[#E8C58E] text-[#8B4A09] text-xs font-bold whitespace-nowrap shrink-0"
            aria-label="Mở tour hướng dẫn sử dụng 9 bước"
          >
            <Compass className="w-3.5 h-3.5 text-[#C26D18] shrink-0" />
            <span>Tour</span>
          </button>
          {activeAccount ? (
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E0F2EA] border border-[#9ACBB5] text-[#144D35] text-xs font-bold whitespace-nowrap shrink-0"
              aria-label="Đổi tài khoản"
            >
              <Users className="w-3.5 h-3.5 text-[#1E6B4B] shrink-0" />
              <span>Đổi TK</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E0F2EA] border border-[#9ACBB5] text-[#144D35] text-xs font-bold whitespace-nowrap shrink-0"
              aria-label="Đăng nhập hoặc tạo tài khoản"
            >
              <LogIn className="w-3.5 h-3.5 text-[#1E6B4B] shrink-0" />
              <span>Đăng nhập</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg bg-white border border-[#DDD4C3] text-[#1F1E1C] shrink-0"
            aria-label="Mở menu điều hướng"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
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

      {/* Account Switcher & Settings Modal */}
      {accountModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242422]/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-switcher-title"
        >
          <div className="w-full max-w-md bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-xl">
            <div className="h-2 w-full bg-[#1E6B4B]" />
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#DDD4C3] pb-3">
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1E6B4B]">
                    QUẢN LÝ & CHUYỂN ĐỔI
                  </div>
                  <h3 id="account-switcher-title" className="font-display text-xl font-bold text-[#1F1E1C]">
                    Chuyển đổi tài khoản
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(false)}
                  aria-label="Đóng hộp thoại tài khoản"
                  className="p-1.5 rounded-lg text-[#4E4A42] hover:text-[#1F1E1C] hover:bg-[#FAF6EE]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B]">
                  {activeAccount ? 'Đang đăng nhập' : 'Trạng thái hiện tại'}
                </div>
                {activeAccount ? (
                  <div className="p-3 rounded-xl bg-[#E0F2EA]/70 border border-[#9ACBB5] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1F1E1C] truncate">
                        {activeAccount.fullName}
                      </div>
                      <div className="text-xs text-[#4E4A42] truncate">{activeAccount.email}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#1E6B4B] shrink-0">
                      <Check className="w-3.5 h-3.5" />
                      Đang mở
                    </span>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#FAF6EE] border border-[#DDD4C3]">
                    <div className="text-sm font-bold text-[#1F1E1C]">
                      Chưa đăng nhập tài khoản
                    </div>
                    <div className="text-xs text-[#4E4A42] mt-0.5">
                      Bạn đang sử dụng Trang chủ ở chế độ khách. Đăng nhập hoặc tạo tài khoản để lưu riêng tiến trình.
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#4E4A42]">
                  <Users className="w-3.5 h-3.5 text-[#C8433B]" />
                  <span>
                    {activeAccount
                      ? `Chọn nhanh tài khoản khác (${Math.max(0, accounts.length - 1)})`
                      : `Chọn nhanh tài khoản có sẵn (${accounts.length})`}
                  </span>
                </div>
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {accounts
                    .filter((a) => a.id !== activeAccount?.id)
                    .map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          switchAccount(acc.id);
                          setAccountModalOpen(false);
                          setMobileMenuOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[#DDD4C3] bg-[#FAF6EE]/60 hover:border-[#1E6B4B] hover:bg-[#E0F2EA]/40 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#1F1E1C] truncate">{acc.fullName}</div>
                          <div className="text-xs text-[#4E4A42] truncate">{acc.email}</div>
                        </div>
                        <span className="text-xs font-bold text-[#1E6B4B] shrink-0 whitespace-nowrap">
                          Chuyển →
                        </span>
                      </button>
                    ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#DDD4C3] space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setAccountModalOpen(false);
                    startProductTour();
                  }}
                  className="w-full py-2.5 px-4 bg-[#FDF1DC] border border-[#E8C58E] hover:bg-[#fbe6c2] rounded-xl text-sm font-bold text-[#8B4A09] flex items-center justify-center gap-2 transition-colors"
                >
                  <Compass className="w-4 h-4 text-[#C26D18]" />
                  <span>Xem lại hướng dẫn sử dụng (9 bước)</span>
                </button>
                {activeAccount && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountModalOpen(false);
                      replayOnboarding();
                    }}
                    className="w-full py-2.5 px-4 bg-white border border-[#DDD4C3] hover:border-[#1E6B4B] rounded-xl text-sm font-bold text-[#1F1E1C] flex items-center justify-center gap-2 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4 text-[#1E6B4B]" />
                    <span>Xem lại giới thiệu lần đầu</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAccountModalOpen(false);
                    setAuthOpen(true);
                  }}
                  className="w-full py-2.5 px-4 bg-[#E0F2EA] border border-[#9ACBB5] hover:bg-[#d2ebdf] rounded-xl text-sm font-bold text-[#144D35] flex items-center justify-center gap-2 transition-colors"
                >
                  <UserPlus className="w-4 h-4 text-[#1E6B4B]" />
                  <span>Đăng nhập / Tạo tài khoản mới</span>
                </button>
                {activeAccount && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountModalOpen(false);
                      logout();
                    }}
                    className="w-full py-2.5 px-4 bg-[#FCE9E6] hover:bg-[#f8d7d2] rounded-xl text-sm font-bold text-[#C8433B] flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất về chế độ khách</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Guide Modal */}
      {guideModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242422]/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-modal-title"
        >
          <div className="w-full max-w-lg bg-white border border-[#DDD4C3] rounded-2xl overflow-hidden shadow-xl">
            <div className="h-2 w-full bg-[#C26D18]" />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#DDD4C3] pb-3">
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C26D18]">
                    TỔNG QUAN NHANH
                  </div>
                  <h3 id="guide-modal-title" className="font-display text-xl font-bold text-[#1F1E1C]">
                    Hướng dẫn sử dụng Smart UniChoice
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideModalOpen(false)}
                  aria-label="Đóng tóm tắt hướng dẫn"
                  className="p-1.5 rounded-lg text-[#4E4A42] hover:text-[#1F1E1C] hover:bg-[#FAF6EE]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm text-[#1F1E1C] leading-relaxed">
                <p className="text-[#4E4A42] font-medium">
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
                <div className="p-3 rounded-xl bg-[#FAF6EE] border border-[#DDD4C3] text-xs font-medium text-[#4E4A42]">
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
                  className="px-4 py-2 bg-[#FDF1DC] border border-[#E8C58E] hover:bg-[#fbe6c2] text-[#8B4A09] text-sm font-bold rounded-xl inline-flex items-center gap-1.5 transition-colors"
                >
                  <Compass className="w-4 h-4 text-[#C26D18]" />
                  <span>Bắt đầu tour hướng dẫn 9 bước</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGuideModalOpen(false)}
                  className="px-4 py-2 bg-[#1F1E1C] hover:bg-[#3a3834] text-white text-sm font-bold rounded-xl transition-colors"
                >
                  Đã hiểu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
