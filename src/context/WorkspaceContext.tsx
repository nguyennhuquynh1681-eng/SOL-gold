import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AdmissionScenario,
  ChatMessage,
  JournalEntry,
  MajorComparisonNote,
  NavSection,
  StudentProfile,
  SurveyResult,
  UserAccount,
  UserWorkspaceData,
  VirtualRoomMessage,
  WishItem,
} from '../types';
import { storageRepo } from '../services/storage';
import { AIStatus, fetchAIStatus } from '../services/aiService';

interface WorkspaceContextValue {
  ready: boolean;
  accounts: UserAccount[];
  activeAccount: UserAccount | null;
  workspace: UserWorkspaceData | null;
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  aiStatus: AIStatus;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  authOpen: boolean;
  setAuthOpen: (open: boolean) => void;

  // Auth
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (fullName: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  switchAccount: (userId: string) => void;
  logout: () => void;

  // Onboarding
  setOnboardingStep: (step: number) => void;
  completeOnboarding: () => void;
  replayOnboarding: () => void;

  // Interactive Product Tour
  tourDrawerOpen: boolean;
  setTourDrawerOpen: (open: boolean) => void;
  startProductTour: () => void;
  setProductTourStep: (step: number) => void;
  completeProductTour: () => void;
  skipProductTour: () => void;

  // Profile & Explore
  updateProfile: (patch: Partial<StudentProfile>) => void;
  saveSurveyResult: (result: SurveyResult) => void;
  toggleShortlistMajor: (majorId: string) => void;
  saveComparisonNote: (majorId: string, note: MajorComparisonNote) => void;

  // Admission Lab
  addScenario: (scenario: Omit<AdmissionScenario, 'id' | 'createdAt'>) => void;
  deleteScenario: (id: string) => void;
  addWish: (wish: Omit<WishItem, 'id' | 'order' | 'addedAt'>) => void;
  removeWish: (id: string) => void;
  moveWish: (id: string, direction: 'up' | 'down') => void;
  updateWishPassion: (id: string, passionLevel: 1 | 2 | 3 | 4 | 5) => void;

  // Decision Journal
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateJournalEntry: (id: string, patch: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;

  // Chatbot & Support
  appendChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChatHistory: () => void;
  appendRoomMessage: (roomId: string, msg: Omit<VirtualRoomMessage, 'id' | 'timestamp'>) => void;
  endRoomSession: (roomId: string) => void;
  toggleBookConsultation: (slotId: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function formatShortDate(): string {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [activeAccount, setActiveAccount] = useState<UserAccount | null>(null);
  const [workspace, setWorkspace] = useState<UserWorkspaceData | null>(null);
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [aiStatus, setAiStatus] = useState<AIStatus>({
    geminiConfigured: false,
    model: 'gemini-4-hydrogen',
  });
  const [chatOpen, setChatOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [tourDrawerOpen, setTourDrawerOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await storageRepo.ensureSeeded();
      const loadedAccounts = storageRepo.getAccounts();
      const activeId = storageRepo.getActiveUserId();
      const foundAccount = activeId ? loadedAccounts.find((a) => a.id === activeId) ?? null : null;

      if (!mounted) return;
      setAccounts(loadedAccounts);
      setActiveAccount(foundAccount);
      if (foundAccount) {
        setWorkspace(storageRepo.getWorkspace(foundAccount.id, foundAccount.fullName));
      } else {
        setWorkspace(storageRepo.getGuestWorkspace());
      }
      setReady(true);

      const status = await fetchAIStatus();
      if (mounted) setAiStatus(status);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persistWorkspace = useCallback((updater: (prev: UserWorkspaceData) => UserWorkspaceData) => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      storageRepo.saveWorkspace(next);
      return next;
    });
  }, []);

  const recordOverloadPoint = (
    prev: UserWorkspaceData,
    optionsCount: number,
    changeDelta: number,
    hesitationOverride?: number,
    confidenceOverride?: number
  ) => {
    const today = formatShortDate();
    const recentEntries = prev.journalEntries;
    const avgHes =
      hesitationOverride ??
      (recentEntries.length > 0
        ? Math.round(
            recentEntries.reduce((s, e) => s + e.hesitationLevel, 0) / recentEntries.length
          )
        : prev.overloadHistory[prev.overloadHistory.length - 1]?.hesitation ?? 3);

    const avgConf =
      confidenceOverride ??
      (recentEntries.length > 0
        ? Math.round(
            recentEntries.reduce((s, e) => s + e.confidenceLevel, 0) / recentEntries.length
          )
        : prev.overloadHistory[prev.overloadHistory.length - 1]?.confidence ?? 3);

    const history = [...prev.overloadHistory];
    const last = history[history.length - 1];
    if (last && last.date === today) {
      history[history.length - 1] = {
        date: today,
        optionsCount,
        changeCount: last.changeCount + changeDelta,
        hesitation: avgHes,
        confidence: avgConf,
      };
    } else {
      history.push({
        date: today,
        optionsCount,
        changeCount: changeDelta,
        hesitation: avgHes,
        confidence: avgConf,
      });
    }
    return history.slice(-12);
  };

  const login = async (email: string, password: string) => {
    const res = await storageRepo.login(email, password);
    if (!res.ok) return { ok: false, error: res.error };
    setAccounts(storageRepo.getAccounts());
    setActiveAccount(res.account);
    setWorkspace(storageRepo.getWorkspace(res.account.id, res.account.fullName));
    setActiveNav('home');
    setChatOpen(false);
    setAuthOpen(false);
    return { ok: true };
  };

  const register = async (fullName: string, email: string, password: string) => {
    const res = await storageRepo.registerAccount(fullName, email, password);
    if (!res.ok) return { ok: false, error: res.error };
    setAccounts(storageRepo.getAccounts());
    setActiveAccount(res.account);
    setWorkspace(storageRepo.getWorkspace(res.account.id, res.account.fullName));
    setActiveNav('home');
    setChatOpen(false);
    setAuthOpen(false);
    return { ok: true };
  };

  const switchAccount = (userId: string) => {
    const account = storageRepo.switchToDemoAccount(userId);
    if (!account) return;
    setActiveAccount(account);
    setWorkspace(storageRepo.getWorkspace(account.id, account.fullName));
    setActiveNav('home');
    setChatOpen(false);
    setAuthOpen(false);
  };

  const logout = () => {
    storageRepo.setActiveUserId(null);
    setActiveAccount(null);
    setWorkspace(storageRepo.getGuestWorkspace());
    setActiveNav('home');
    setChatOpen(false);
    setAuthOpen(false);
  };

  const setOnboardingStep = (step: number) => {
    persistWorkspace((prev) => ({ ...prev, onboardingStep: step }));
  };

  const completeOnboarding = () => {
    persistWorkspace((prev) => ({
      ...prev,
      onboardingCompleted: true,
      onboardingStep: 5,
      productTourStatus: prev.productTourStatus === 'unseen' ? 'in_progress' : prev.productTourStatus,
      productTourStep: prev.productTourStatus === 'unseen' ? 0 : prev.productTourStep,
    }));
  };

  const replayOnboarding = () => {
    persistWorkspace((prev) => ({ ...prev, onboardingCompleted: false, onboardingStep: 0 }));
  };

  const startProductTour = () => {
    setActiveNav('home');
    setChatOpen(false);
    persistWorkspace((prev) => ({
      ...prev,
      productTourStatus: 'in_progress',
      productTourStep: 0,
    }));
  };

  const setProductTourStep = (step: number) => {
    persistWorkspace((prev) => ({
      ...prev,
      productTourStatus: 'in_progress',
      productTourStep: step,
    }));
  };

  const completeProductTour = () => {
    setTourDrawerOpen(false);
    setActiveNav('home');
    persistWorkspace((prev) => ({
      ...prev,
      productTourStatus: 'completed',
      productTourStep: 8,
    }));
  };

  const skipProductTour = () => {
    setTourDrawerOpen(false);
    persistWorkspace((prev) => ({
      ...prev,
      productTourStatus: 'skipped',
    }));
  };

  const updateProfile = (patch: Partial<StudentProfile>) => {
    persistWorkspace((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const saveSurveyResult = (result: SurveyResult) => {
    persistWorkspace((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        surveyResult: result,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const toggleShortlistMajor = (majorId: string) => {
    persistWorkspace((prev) => {
      const exists = prev.shortlistedMajorIds.includes(majorId);
      const nextShortlist = exists
        ? prev.shortlistedMajorIds.filter((id) => id !== majorId)
        : [...prev.shortlistedMajorIds, majorId];
      return {
        ...prev,
        shortlistedMajorIds: nextShortlist,
        overloadHistory: recordOverloadPoint(prev, nextShortlist.length + prev.wishes.length, 1),
      };
    });
  };

  const saveComparisonNote = (majorId: string, note: MajorComparisonNote) => {
    persistWorkspace((prev) => ({
      ...prev,
      comparisonNotes: {
        ...prev.comparisonNotes,
        [majorId]: note,
      },
    }));
  };

  const addScenario = (scenario: Omit<AdmissionScenario, 'id' | 'createdAt'>) => {
    persistWorkspace((prev) => ({
      ...prev,
      scenarios: [
        {
          ...scenario,
          id: `sc-${Date.now()}`,
          createdAt: new Date().toISOString(),
        },
        ...prev.scenarios,
      ],
    }));
  };

  const deleteScenario = (id: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      scenarios: prev.scenarios.filter((s) => s.id !== id),
    }));
  };

  const addWish = (wish: Omit<WishItem, 'id' | 'order' | 'addedAt'>) => {
    persistWorkspace((prev) => {
      const nextWish: WishItem = {
        ...wish,
        id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        order: prev.wishes.length + 1,
        addedAt: new Date().toISOString(),
      };
      const nextWishes = [...prev.wishes, nextWish];
      const autoJournal: JournalEntry = {
        id: `j-auto-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        majorName: wish.majorName,
        universityName: wish.universityName,
        methodLabel: wish.methodLabel,
        status: 'Ghi chú hệ thống',
        reasonChosen: `Đã thêm vào Nguyện vọng #${nextWish.order} (${wish.tier}) trong Admission Lab.`,
        reasonEliminated: '',
        changeFactor: 'Cập nhật danh sách nguyện vọng từ công cụ mô phỏng.',
        hesitationLevel: 3,
        confidenceLevel: 4,
      };
      return {
        ...prev,
        wishes: nextWishes,
        journalEntries: [autoJournal, ...prev.journalEntries],
        overloadHistory: recordOverloadPoint(
          prev,
          prev.shortlistedMajorIds.length + nextWishes.length,
          1
        ),
      };
    });
  };

  const removeWish = (id: string) => {
    persistWorkspace((prev) => {
      const target = prev.wishes.find((w) => w.id === id);
      const filtered = prev.wishes
        .filter((w) => w.id !== id)
        .map((w, idx) => ({ ...w, order: idx + 1 }));

      const nextJournal = target
        ? [
            {
              id: `j-auto-${Date.now()}`,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              majorName: target.majorName,
              universityName: target.universityName,
              methodLabel: target.methodLabel,
              status: 'Ghi chú hệ thống' as const,
              reasonChosen: '',
              reasonEliminated: `Đã rút khỏi danh sách nguyện vọng (trước đây ở vị trí #${target.order}).`,
              changeFactor: 'Tinh gọn danh sách nguyện vọng trong Admission Lab.',
              hesitationLevel: 2 as const,
              confidenceLevel: 4 as const,
            },
            ...prev.journalEntries,
          ]
        : prev.journalEntries;

      return {
        ...prev,
        wishes: filtered,
        journalEntries: nextJournal,
        overloadHistory: recordOverloadPoint(
          prev,
          prev.shortlistedMajorIds.length + filtered.length,
          1
        ),
      };
    });
  };

  const moveWish = (id: string, direction: 'up' | 'down') => {
    persistWorkspace((prev) => {
      const idx = prev.wishes.findIndex((w) => w.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.wishes.length) return prev;
      const copy = [...prev.wishes];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      const reordered = copy.map((w, i) => ({ ...w, order: i + 1 }));
      return {
        ...prev,
        wishes: reordered,
        overloadHistory: recordOverloadPoint(
          prev,
          prev.shortlistedMajorIds.length + reordered.length,
          1
        ),
      };
    });
  };

  const updateWishPassion = (id: string, passionLevel: 1 | 2 | 3 | 4 | 5) => {
    persistWorkspace((prev) => ({
      ...prev,
      wishes: prev.wishes.map((w) => (w.id === id ? { ...w, passionLevel } : w)),
    }));
  };

  const addJournalEntry = (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    persistWorkspace((prev) => {
      const now = new Date().toISOString();
      const nextEntries: JournalEntry[] = [
        {
          ...entry,
          id: `j-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        },
        ...prev.journalEntries,
      ];
      return {
        ...prev,
        journalEntries: nextEntries,
        overloadHistory: recordOverloadPoint(
          prev,
          prev.shortlistedMajorIds.length + prev.wishes.length,
          1,
          entry.hesitationLevel,
          entry.confidenceLevel
        ),
      };
    });
  };

  const updateJournalEntry = (id: string, patch: Partial<JournalEntry>) => {
    persistWorkspace((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.map((j) =>
        j.id === id ? { ...j, ...patch, updatedAt: new Date().toISOString() } : j
      ),
    }));
  };

  const deleteJournalEntry = (id: string) => {
    persistWorkspace((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((j) => j.id !== id),
    }));
  };

  const appendChatMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    persistWorkspace((prev) => ({
      ...prev,
      chatHistory: [
        ...prev.chatHistory,
        {
          ...msg,
          id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: new Date().toISOString(),
        },
      ],
    }));
  };

  const clearChatHistory = () => {
    persistWorkspace((prev) => ({ ...prev, chatHistory: [] }));
  };

  const appendRoomMessage = (
    roomId: string,
    msg: Omit<VirtualRoomMessage, 'id' | 'timestamp'>
  ) => {
    persistWorkspace((prev) => {
      const existing = prev.virtualRoomSessions[roomId] ?? {
        roomId,
        startedAt: new Date().toISOString(),
        messages: [],
      };
      return {
        ...prev,
        virtualRoomSessions: {
          ...prev.virtualRoomSessions,
          [roomId]: {
            ...existing,
            endedAt: undefined,
            messages: [
              ...existing.messages,
              {
                ...msg,
                id: `rm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                timestamp: new Date().toISOString(),
              },
            ],
          },
        },
      };
    });
  };

  const endRoomSession = (roomId: string) => {
    persistWorkspace((prev) => {
      const existing = prev.virtualRoomSessions[roomId];
      if (!existing) return prev;
      return {
        ...prev,
        virtualRoomSessions: {
          ...prev.virtualRoomSessions,
          [roomId]: {
            ...existing,
            endedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const toggleBookConsultation = (slotId: string) => {
    persistWorkspace((prev) => {
      const exists = prev.bookedConsultations.includes(slotId);
      return {
        ...prev,
        bookedConsultations: exists
          ? prev.bookedConsultations.filter((id) => id !== slotId)
          : [...prev.bookedConsultations, slotId],
      };
    });
  };

  return (
    <WorkspaceContext.Provider
      value={{
        ready,
        accounts,
        activeAccount,
        workspace,
        activeNav,
        setActiveNav,
        aiStatus,
        chatOpen,
        setChatOpen,
        authOpen,
        setAuthOpen,
        login,
        register,
        switchAccount,
        logout,
        setOnboardingStep,
        completeOnboarding,
        replayOnboarding,
        tourDrawerOpen,
        setTourDrawerOpen,
        startProductTour,
        setProductTourStep,
        completeProductTour,
        skipProductTour,
        updateProfile,
        saveSurveyResult,
        toggleShortlistMajor,
        saveComparisonNote,
        addScenario,
        deleteScenario,
        addWish,
        removeWish,
        moveWish,
        updateWishPassion,
        addJournalEntry,
        updateJournalEntry,
        deleteJournalEntry,
        appendChatMessage,
        clearChatHistory,
        appendRoomMessage,
        endRoomSession,
        toggleBookConsultation,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
