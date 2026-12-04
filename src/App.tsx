import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useCareerStore } from './store/useCareerStore';
import { useAuthStore } from './store/useAuthStore';
import { LoginScreen } from './components/LoginScreen';
import { OnboardingRIASECScreen } from './components/OnboardingRIASECScreen';
import { CareerSelectScreen } from './components/CareerSelectScreen';
import { DashboardScreen } from './components/DashboardScreen';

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
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <span className="sr-only">로그인 상태를 확인하는 중</span>
      </div>
    );
  }

  if (authStatus === 'guest') {
    return <LoginScreen />;
  }

  if (currentScreen === 'ONBOARDING') {
    return <OnboardingRIASECScreen />;
  }

  if (currentScreen === 'CAREER_SELECT') {
    return <CareerSelectScreen />;
  }

  return <DashboardScreen />;
};

export default App;
