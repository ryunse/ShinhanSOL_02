# /figma-to-code

Figma 링크를 받아 토큰 기반 React 컴포넌트로 구현합니다.
`figma-implementer` 에이전트를 결정적으로 호출합니다.

## 사용법

```
/figma-to-code <Figma URL 또는 노드 ID>
```

## 절차

1. **Clarify** — figma-implementer가 MCP 4종(get_metadata / get_variable_defs / get_design_context / get_screenshot)으로 스펙 추출. 모호한 부분 질문 후 진행.
2. **Reuse** — 기존 토큰·컴포넌트 재사용 여부 확인. 신규 토큰 필요 시 token-guardian 선행 호출.
3. **Implement** — 토큰 기반 컴포넌트 + Storybook 스토리 생성. 하드코딩 금지.
4. **Evaluate** — design-reviewer 호출. 6게이트 전체 PASS 전 완료 선언 금지.

## 완료 기준

- [ ] 하드코딩 0건 (grep 확인)
- [ ] 사용된 토큰 전부 `src/tokens/design-tokens.css`에 존재
- [ ] `src/components/{Name}/{Name}.stories.tsx` 생성
- [ ] design-reviewer 6게이트 PASS
