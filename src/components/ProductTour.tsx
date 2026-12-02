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
  },
  {
    id: 'ai-chat',
    title: 'Người đồng hành AI',
    description:
      'Bạn có thể trò chuyện với UniChoice AI để nhận nhận xét về hồ sơ, so sánh các phương án và tìm ra bước tiếp theo trong hành trình lựa chọn.',
    targetSelector: '[data-tour="ai-chat"]',
    needsSidebar: false,
    icon: MessageCircle,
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

  const measureTarget = useCallback(() => {
    if (!isTourActive) return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });

    const el = findVisibleTarget(currentStep.targetSelector);
    if (!el) {
      setSpotRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setSpotRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    });
  }, [isTourActive, currentStep.targetSelector]);

  // Synchronize page navigation, mobile drawer, and measure loop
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

    // Measure immediately and after layout settles
    measureTarget();
    const t1 = setTimeout(measureTarget, 80);
    const t2 = setTimeout(measureTarget, 240);

    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [
    isTourActive,
    stepIndex,
    currentStep.navSection,
    currentStep.needsSidebar,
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
          className="fixed pointer-events-none rounded-[14px] ring-2 ring-[#C8433B] shadow-[0_0_0_4px_rgba(255,255,255,0.85)] transition-all duration-200"
          style={{
            top: spotRect.top,
            left: spotRect.left,
            width: spotRect.width,
            height: spotRect.height,
          }}
        />
      )}

      {/* Floating Tour Card */}
      <div
        style={getPopoverStyle()}
        className="fixed z-[75] bg-white border border-[#E1DCD0] rounded-2xl shadow-2xl overflow-hidden transition-all duration-200"
      >
        {/* Top Retro Red Accent Line */}
        <div className="h-1.5 w-full bg-[#C8433B]" />

        <div className="p-5 sm:p-6 space-y-4">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#E3EFE6] text-[#2E5A44] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-mono-num font-semibold text-[#C8433B]">
                  Bước {stepIndex + 1}/{TOUR_STEPS.length}
                </div>
                <h2
                  id="product-tour-title"
                  className="font-display text-lg font-semibold text-[#242422] leading-snug"
                >
                  {currentStep.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng hướng dẫn sử dụng"
              className="p-1.5 rounded-lg text-[#59554D] hover:text-[#242422] hover:bg-[#F7F5F0] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mini Progress Track */}
          <div className="w-full h-1.5 bg-[#EFECE5] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2E5A44] rounded-full transition-all duration-200"
              style={{ width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%` }}
            />
          </div>

          {/* Description */}
          <p className="text-sm text-[#59554D] leading-relaxed">
            {currentStep.description}
          </p>

          {/* Footer Navigation Controls */}
          <div className="pt-3 border-t border-[#E1DCD0] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={skipProductTour}
              className="px-2.5 py-2 text-xs font-medium text-[#59554D] hover:text-[#C8433B] transition-colors whitespace-nowrap"
            >
              Bỏ qua
            </button>

            <div className="flex items-center gap-2">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-3 py-2 text-xs font-medium border border-[#E1DCD0] hover:border-[#2E5A44] text-[#242422] rounded-lg transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay lại</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className={`px-4 py-2 text-xs font-medium text-white rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs ${
                  isLastStep
                    ? 'bg-[#2E5A44] hover:bg-[#234735]'
                    : 'bg-[#C8433B] hover:bg-[#A8322B]'
                }`}
              >
                <span>{isLastStep ? 'Hoàn tất · Bắt đầu khám phá' : 'Tiếp theo'}</span>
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
