# /new-component

토큰 기반 React 컴포넌트를 새로 생성합니다.
`component-builder` 에이전트를 결정적으로 호출합니다.

## 사용법

```
/new-component <컴포넌트명> [설명]
```

## 절차

1. **Clarify** — 필요한 토큰 존재 확인. Props API·variant·state 목록 확정. 토큰 미존재 시 `/sync-tokens` 또는 token-guardian 선행.
2. **Reuse** — 기존 컴포넌트 재사용·확장 가능성 탐색. 유사 컴포넌트 있으면 variant 추가 우선 검토.
3. **Implement** — `src/components/{Name}/{Name}.tsx` + `.stories.tsx` 생성. 요청 범위만 수정.
4. **Evaluate** — 하드코딩 0건, TS strict, 스토리 완성, `tsc --noEmit` 통과 확인.

## 완료 기준

- [ ] `src/components/{Name}/{Name}.tsx` 생성
- [ ] `src/components/{Name}/{Name}.stories.tsx` 생성
- [ ] 하드코딩 0건
- [ ] Props 타입 완전 정의
- [ ] `tsc --noEmit` 통과
