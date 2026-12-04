# WIP — feat/diagnosis-result-mvp (진행 중)

완료: 정적 JSON 7종(src/data), 도메인 엔진+테스트(src/domain, 30개 통과), zustand 저장소(src/store),
해시 화면 전환(src/hooks), 공용 UI, 자가진단·결과 화면 컴포넌트, 진로 화면, 테크트리 컴포넌트(캔버스·목록·노드·가이드·역량 비교).

남음: TreeScreen / VerificationScreen / GrowthScreen 화면, App.tsx 연결(가드·토스트·해제 확인 모달),
index.css 보강, 빌드(tsc) 통과 확인, 모바일·데스크톱 실제 조작 검증.
※ 현재 App.tsx 는 예전 컴포넌트를 import 하고 있어 `npm run build` 는 아직 실패합니다. `npm test` 는 통과합니다.
