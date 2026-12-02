/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { ProfileView } from './components/ProfileView';
import { ExploreView } from './components/ExploreView';
import { AdmissionLabView } from './components/AdmissionLabView';
import { JournalView } from './components/JournalView';
import { SupportView } from './components/SupportView';
import { UniChoiceChatWidget } from './components/UniChoiceChatWidget';
import { ProductTour } from './components/ProductTour';

function SmartUniChoiceRouter() {
  const { ready, activeAccount, workspace, activeNav, authOpen } = useWorkspace();

  if (!ready || !workspace) {
    return (
      <div className="min-h-screen bg-[#EFE8DA] flex items-center justify-center text-sm font-medium text-[#4E4A42]">
        Đang tải không gian học tập...
      </div>
    );
  }

  if (authOpen) {
    return <AuthScreen />;
  }

  if (activeAccount && !workspace.onboardingCompleted) {
    return <OnboardingFlow />;
  }

  return (
    <>
      <AppShell>
        {activeNav === 'home' && <DashboardView />}
        {activeNav === 'profile' && <ProfileView />}
        {activeNav === 'explore' && <ExploreView />}
        {activeNav === 'admission-lab' && <AdmissionLabView />}
        {activeNav === 'journal' && <JournalView />}
        {activeNav === 'support' && <SupportView />}
      </AppShell>
      <UniChoiceChatWidget />
      <ProductTour />
    </>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <SmartUniChoiceRouter />
    </WorkspaceProvider>
  );
}
