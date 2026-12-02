import React, { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  FlaskConical,
  Home,
  MessageCircle,
  MessageSquareHeart,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { NavSection } from '../types';

interface TourStepConfig {
  id: string;
  title: string;
  description: string;
  targetSelector: string | null;
  navSection?: NavSection;
  needsSidebar?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  softBg: string;
}

const TOUR_STEPS: TourStepConfig[] = [
  {
    id: 'welcome',
    title: 'Chào mừng đến với Smart UniChoice!',
    description:
      'Smart UniChoice là người đồng hành giúp bạn hiểu bản thân, khám phá ngành học và xây dựng chiến lược xét tuyển đại học phù hợp.',
    targetSelector: '[data-tour="brand-logo"]',
    navSection: 'home',
    needsSidebar: true,
    icon: Sparkles,
    accentColor: '#C8433B',
    softBg: '#FCE9E6',
  },
  {
    id: 'dashboard',
    title: 'Trang chủ',
    description:
      'Đây là bảng điều khiển của bạn. Bạn có thể theo dõi tiến trình, tiếp tục những công việc đang thực hiện và xem gợi ý học tập dành riêng cho mình.',
    targetSelector: '[data-tour="dashboard"]',
    navSection: 'home',
    needsSidebar: true,
    icon: Home,
    accentColor: '#C8433B',
    softBg: '#FCE9E6',
  },
  {
    id: 'profile',
    title: 'Hồ sơ của tôi',
    description:
      'Hoàn thiện hồ sơ để Smart UniChoice hiểu rõ hơn về năng lực, sở thích và điều kiện của bạn. Những thông tin này sẽ giúp hệ thống đưa ra các gợi ý phù hợp hơn.',
    targetSelector: '[data-tour="profile"]',
    navSection: 'profile',
    needsSidebar: true,
    icon: User,
    accentColor: '#1E6B4B',
    softBg: '#E0F2EA',
  },
  {
    id: 'explore',
    title: 'Khám phá ngành học',
    description:
      'Tìm hiểu các nhóm ngành, trường đại học và cơ hội nghề nghiệp. Bạn có thể lưu lại những lựa chọn khiến mình quan tâm.',
    targetSelector: '[data-tour="explore"]',
    navSection: 'explore',
    needsSidebar: true,
    icon: Compass,
    accentColor: '#C26D18',
    softBg: '#FDF1DC',
  },
  {
    id: 'admission-lab',
    title: 'Phòng thí nghiệm xét tuyển',
    description:
      'Tại đây, bạn có thể thử thay đổi điểm số, phương thức xét tuyển và danh sách nguyện vọng để xem các kịch bản khác nhau.',
    targetSelector: '[data-tour="admission-lab"]',
    navSection: 'admission-lab',
    needsSidebar: true,
    icon: FlaskConical,
    accentColor: '#1B5E80',
    softBg: '#E0EFF7',
  },
  {
    id: 'decision-journal',
    title: 'Nhật ký quyết định',
    description:
      'Ghi lại những lựa chọn, lý do phân vân và mức độ tự tin của bạn. Nhật ký giúp bạn nhìn lại quá trình ra quyết định và nhận biết điều gì đang khiến mình do dự.',
    targetSelector: '[data-tour="decision-journal"]',
    navSection: 'journal',
    needsSidebar: true,
    icon: BookOpen,
    accentColor: '#853459',
    softBg: '#F6E5EE',
  },
  {
    id: 'support',
    title: 'Bạn không phải lựa chọn một mình',
    description:
      'Tham gia phòng tư vấn ảo, tìm hiểu tài liệu và nhận sự hỗ trợ từ giáo viên, cố vấn hoặc sinh viên.',
    targetSelector: '[data-tour="support"]',
    navSection: 'support',
    needsSidebar: true,
    icon: MessageSquareHeart,
    accentColor: '#4B6E28',
    softBg: '#EAF3DF',
  },
  {
    id: 'ai-chat',
    title: 'Người đồng hành AI',
    description:
      'Bạn có thể trò chuyện với UniChoice AI để nhận nhận xét về hồ sơ, so sánh các phương án và tìm ra bước tiếp theo trong hành trình lựa chọn.',
    targetSelector: '[data-tour="ai-chat"]',
    needsSidebar: false,
    icon: MessageCircle,
    accentColor: '#1E6B4B',
    softBg: '#E0F2EA',
  },
  {
    id: 'complete',
    title: 'Bạn đã sẵn sàng!',
    description:
      'Bạn đã biết những khu vực chính của Smart UniChoice. Hãy bắt đầu từ hồ sơ cá nhân và khám phá từng bước theo nhịp độ của mình.',
    targetSelector: null,
    navSection: 'home',
    needsSidebar: false,
    icon: Check,
    accentColor: '#1E6B4B',
    softBg: '#E0F2EA',
  },
];

interface SpotRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(selector: string | null): HTMLElement | null {
  if (!selector) return null;
  const candidates = Array.from(document.querySelectorAll(selector)) as HTMLElement[];
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export function ProductTour() {
  const {
    workspace,
    setActiveNav,
    setChatOpen,
    setTourDrawerOpen,
    setProductTourStep,
    completeProductTour,
    skipProductTour,
  } = useWorkspace();

  const [spotRect, setSpotRect] = useState<SpotRect | null>(null);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  const isTourActive =
    Boolean(workspace) &&
    workspace!.onboardingCompleted &&
    (workspace!.productTourStatus === 'unseen' ||
      workspace!.productTourStatus === 'in_progress');

  const rawStep = workspace?.productTourStep ?? 0;
  const stepIndex = Math.min(Math.max(rawStep, 0), TOUR_STEPS.length - 1);
  const currentStep = TOUR_STEPS[stepIndex];

  const measureTarget = useCallback((shouldScroll = false) => {
    if (!isTourActive) return false;
    setViewport({ w: window.innerWidth, h: window.innerHeight });

    const el = findVisibleTarget(currentStep.targetSelector);
    if (!el) {
      setSpotRect(null);
      return false;
    }
    if (shouldScroll) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setSpotRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    });
    return true;
  }, [isTourActive, currentStep.targetSelector]);

  // Synchronize page navigation, mobile drawer, and wait safely for target DOM elements
  useEffect(() => {
    if (!isTourActive) return;

    setChatOpen(false);
    if (currentStep.navSection) {
      setActiveNav(currentStep.navSection);
    }

    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      setTourDrawerOpen(Boolean(currentStep.needsSidebar));
    } else {
      setTourDrawerOpen(false);
    }

    const foundNow = measureTarget(true);
    const t1 = setTimeout(() => measureTarget(true), 80);
    const t2 = setTimeout(() => measureTarget(false), 240);
    const t3 = setTimeout(() => measureTarget(false), 480);

    let observer: MutationObserver | null = null;
    if (!foundNow && currentStep.targetSelector) {
      observer = new MutationObserver(() => {
        if (measureTarget(true)) {
          observer?.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    const onViewportChange = () => measureTarget(false);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      observer?.disconnect();
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [
    isTourActive,
    stepIndex,
    currentStep.navSection,
    currentStep.needsSidebar,
    currentStep.targetSelector,
    measureTarget,
    setActiveNav,
    setChatOpen,
    setTourDrawerOpen,
  ]);

  // Keyboard Escape support
  useEffect(() => {
    if (!isTourActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipProductTour();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTourActive, skipProductTour]);

  if (!isTourActive || !workspace) return null;

  const isLastStep = stepIndex === TOUR_STEPS.length - 1;
  const Icon = currentStep.icon;

  const handleNext = () => {
    if (isLastStep) {
      completeProductTour();
    } else {
      setProductTourStep(stepIndex + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setProductTourStep(stepIndex - 1);
    }
  };

  const handleClose = () => {
    if (isLastStep) {
      completeProductTour();
    } else {
      skipProductTour();
    }
  };

  // Compute non-overlapping responsive popover coordinates
  const getPopoverStyle = (): React.CSSProperties => {
    const isMobile = viewport.w < 640;
    const cardW = isMobile ? viewport.w - 32 : 390;

    if (!spotRect) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: `${Math.min(cardW, 420)}px`,
      };
    }

    if (isMobile) {
      // If spotlight is near bottom (e.g. ai-chat button), anchor card near top
      const spotInBottomHalf = spotRect.top > viewport.h * 0.52;
      return spotInBottomHalf
        ? { top: '16px', left: '16px', right: '16px' }
        : { bottom: '16px', left: '16px', right: '16px' };
    }

    // Desktop smart placement
    const estimatedHeight = 290;

    // Right of sidebar element
    if (spotRect.left + spotRect.width + 20 + cardW < viewport.w) {
      const clampedTop = Math.min(
        Math.max(16, spotRect.top - 12),
        Math.max(16, viewport.h - estimatedHeight - 16)
      );
      return {
        top: `${clampedTop}px`,
        left: `${spotRect.left + spotRect.width + 20}px`,
        width: `${cardW}px`,
      };
    }

    // Left/above floating bottom-right button (ai-chat)
    const leftPos = Math.max(16, spotRect.left - cardW - 20);
    const clampedTop = Math.min(
      Math.max(16, spotRect.top - estimatedHeight + spotRect.height),
      Math.max(16, viewport.h - estimatedHeight - 16)
    );
    return {
      top: `${clampedTop}px`,
      left: `${leftPos}px`,
      width: `${cardW}px`,
    };
  };

  return (
    <div
      className="fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-tour-title"
    >
      {/* Charcoal Overlay with SVG Cutout Spotlight */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-auto"
        width={viewport.w}
        height={viewport.h}
        aria-hidden="true"
      >
        <defs>
          <mask id="smart-unichoice-tour-mask">
            <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="white" />
            {spotRect && (
              <rect
                x={spotRect.left}
                y={spotRect.top}
                width={spotRect.width}
                height={spotRect.height}
                rx="14"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width={viewport.w}
          height={viewport.h}
          fill="rgba(36, 36, 34, 0.62)"
          mask="url(#smart-unichoice-tour-mask)"
        />
      </svg>

      {/* Crisp Highlight Frame around Spotlighted Element */}
      {spotRect && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none rounded-[14px] transition-all duration-200"
          style={{
            top: spotRect.top,
            left: spotRect.left,
            width: spotRect.width,
            height: spotRect.height,
            boxShadow: `0 0 0 3px ${currentStep.accentColor}, 0 0 0 6px rgba(255,255,255,0.88)`,
          }}
        />
      )}

      {/* Floating Tour Card */}
      <div
        style={getPopoverStyle()}
        className="fixed z-[75] bg-white border border-[#DDD4C3] rounded-2xl shadow-2xl overflow-hidden transition-all duration-200"
      >
        {/* Top Signature Accent Line */}
        <div className="h-2 w-full" style={{ backgroundColor: currentStep.accentColor }} />

        <div className="p-5 sm:p-6 space-y-4">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                style={{ backgroundColor: currentStep.softBg, color: currentStep.accentColor }}
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div
                  style={{ color: currentStep.accentColor }}
                  className="text-[11px] font-mono-num font-extrabold uppercase tracking-wider"
                >
                  BƯỚC {stepIndex + 1}/{TOUR_STEPS.length}
                </div>
                <h2
                  id="product-tour-title"
                  className="font-display text-lg font-bold text-[#1F1E1C] leading-snug"
                >
                  {currentStep.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng hướng dẫn sử dụng"
              className="p-1.5 rounded-lg text-[#4E4A42] hover:text-[#1F1E1C] hover:bg-[#FAF6EE] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mini Progress Track */}
          <div className="w-full h-2 bg-[#EFE8DA] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%`,
                backgroundColor: currentStep.accentColor,
              }}
            />
          </div>

          {/* Description */}
          <p className="text-sm font-medium text-[#4E4A42] leading-relaxed">
            {currentStep.description}
          </p>

          {/* Footer Navigation Controls */}
          <div className="pt-3 border-t border-[#DDD4C3] flex flex-wrap items-center justify-between gap-2">
            {!isLastStep ? (
              <button
                type="button"
                onClick={skipProductTour}
                className="px-2.5 py-2 text-xs font-bold text-[#4E4A42] hover:text-[#C8433B] transition-colors whitespace-nowrap"
              >
                Bỏ qua
              </button>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E6B4B]">
                Hoàn tất
              </span>
            )}

            <div className="flex items-center gap-2 ml-auto">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-3 py-2 text-xs font-bold border border-[#DDD4C3] hover:border-[#1E6B4B] text-[#1F1E1C] rounded-lg transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay lại</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className={`px-4 py-2 text-xs font-bold text-white rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs ${
                  isLastStep
                    ? 'bg-[#1E6B4B] hover:bg-[#144D35]'
                    : 'bg-[#C8433B] hover:bg-[#A32F28]'
                }`}
              >
                <span>{isLastStep ? 'Bắt đầu khám phá' : 'Tiếp theo'}</span>
                {isLastStep ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
