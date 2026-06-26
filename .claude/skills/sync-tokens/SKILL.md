# /sync-tokens

Figma 변수를 `src/tokens`에 동기화합니다.
`token-guardian` 에이전트를 결정적으로 호출합니다.

## 사용법

```
/sync-tokens <Figma URL 또는 파일 키>
```

## 절차

1. **Clarify** — token-guardian이 `get_variable_defs`로 Figma 변수 목록 추출. 기존 토큰과 diff 확인.
2. **Reuse** — 이미 매핑된 토큰 재사용. 중복 토큰 생성 방지.
3. **Implement** — `src/tokens/design-tokens.css`의 `@theme {}` 블록 업데이트. 네이밍: `--{category}-{semantic-name}`.
4. **Evaluate** — 패턴 일관성, `README.md` 업데이트, 컴포넌트에서 참조 가능 상태 확인.

## 완료 기준

- [ ] Figma 변수가 `--{category}-{name}` 패턴으로 매핑
- [ ] `@theme {}` 블록 내에만 추가
- [ ] `src/tokens/README.md` 반영 (신규 카테고리 시)
