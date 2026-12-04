import React from 'react';
import { useCareerStore } from './store/useCareerStore';
import { OnboardingScreen } from './components/OnboardingScreen';
import { CareerSelectScreen } from './components/CareerSelectScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { AuthWidget } from './components/AuthWidget';

export const App: React.FC = () => {
  const currentScreen = useCareerStore((s) => s.currentScreen);

  return (
    <>
      {currentScreen === 'ONBOARDING' && <OnboardingScreen />}
      {currentScreen === 'CAREER_SELECT' && <CareerSelectScreen />}
      {currentScreen === 'DASHBOARD' && <DashboardScreen />}
      <AuthWidget />
    </>
  );
};

export default App;
