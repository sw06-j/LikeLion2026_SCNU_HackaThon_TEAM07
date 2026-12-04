import React from 'react';
import { AppHeader } from './components/ui/AppHeader';
import { Toasts } from './components/ui/Toasts';
import { Button, Card } from './components/ui/primitives';
import { useHashRoute } from './hooks/useHashRoute';
import { CareerScreen } from './screens/CareerScreen';
import { DiagnosisResultScreen } from './screens/DiagnosisResultScreen';
import { DiagnosisScreen } from './screens/DiagnosisScreen';
import { useAppStore } from './store/useAppStore';

function PendingScreen({ title }: { title: string }) {
  const setScreen = useAppStore((s) => s.setScreen);
  return (
    <main className="mx-auto w-full max-w-2xl px-3 py-12 text-center">
      <Card>
        <h1 className="text-xl font-extrabold text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-400">이 화면은 현재 작업 중입니다.</p>
        <div className="mt-5 flex justify-center gap-2">
          <Button variant="secondary" onClick={() => setScreen('result')}>결과로 돌아가기</Button>
          <Button variant="primary" onClick={() => setScreen('career')}>진로 선택</Button>
        </div>
      </Card>
    </main>
  );
}

export const App: React.FC = () => {
  const screen = useAppStore((s) => s.screen);
  const diagnosis = useAppStore((s) => s.diagnosis);
  const careerId = useAppStore((s) => s.careerId);
  useHashRoute(screen);

  let content: React.ReactNode;
  if (screen !== 'diagnosis' && !diagnosis) {
    content = <DiagnosisScreen />;
  } else if (screen === 'diagnosis') {
    content = <DiagnosisScreen />;
  } else if (screen === 'result') {
    content = <DiagnosisResultScreen />;
  } else if (screen === 'career') {
    content = <CareerScreen />;
  } else if (screen === 'tree') {
    content = careerId ? <PendingScreen title="테크트리" /> : <CareerScreen />;
  } else if (screen === 'verify') {
    content = <PendingScreen title="검증 테스트" />;
  } else {
    content = <PendingScreen title="성장 캐릭터·티어" />;
  }

  return (
    <div className="min-h-full bg-slate-950">
      <AppHeader current={screen} />
      {content}
      <Toasts />
    </div>
  );
};

export default App;
