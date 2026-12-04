import React, { useEffect } from 'react';
import { useCareerStore } from './store/useCareerStore';
import { useAuthStore } from './store/useAuthStore';
import { LoginScreen } from './components/LoginScreen';
import { OnboardingRIASECScreen } from './components/OnboardingRIASECScreen';
import { CareerSelectScreen } from './components/CareerSelectScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { ScreenErrorBoundary } from './components/ScreenErrorBoundary';
import { Mascot } from './components/Mascot';
import { STATE_LINE } from './data/mascotLines';

export const App: React.FC = () => {
  const currentScreen = useCareerStore((s) => s.currentScreen);
  const authStatus = useAuthStore((s) => s.status);
  const initAuth = useAuthStore((s) => s.init);

  useEffect(() => {
    void initAuth();
  }, [initAuth]);

  if (authStatus === 'checking') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center" role="status" aria-live="polite">
        <Mascot size="sm" message={STATE_LINE.loading} bubble="side" />
      </div>
    );
  }

  // 화면마다 오류 경계를 따로 두고, 화면이 바뀌면(key) 오류 상태도 새로 시작
  const screenKey = authStatus === 'guest' ? 'LOGIN' : currentScreen;
  return (
    <ScreenErrorBoundary key={screenKey}>
      {authStatus === 'guest' ? (
        <LoginScreen />
      ) : currentScreen === 'ONBOARDING' ? (
        <OnboardingRIASECScreen />
      ) : currentScreen === 'CAREER_SELECT' ? (
        <CareerSelectScreen />
      ) : (
        <DashboardScreen />
      )}
    </ScreenErrorBoundary>
  );
};

export default App;
