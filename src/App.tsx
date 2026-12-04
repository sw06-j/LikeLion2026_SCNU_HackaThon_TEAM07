import React from 'react';
import { useCareerStore } from './store/useCareerStore';
import { OnboardingScreen } from './components/OnboardingScreen';
import { CareerSelectScreen } from './components/CareerSelectScreen';
import { DashboardScreen } from './components/DashboardScreen';

export const App: React.FC = () => {
  const currentScreen = useCareerStore((s) => s.currentScreen);

  if (currentScreen === 'ONBOARDING') {
    return <OnboardingScreen />;
  }

  if (currentScreen === 'CAREER_SELECT') {
    return <CareerSelectScreen />;
  }

  return <DashboardScreen />;
};

export default App;
