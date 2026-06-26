# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## 프로젝트 목적

Figma 디자인 시스템을 코드로 변환하는 하네스입니다.  
모든 시각 값은 토큰을 통해서만 흐르고, 하드코딩은 사람이 아닌 도구가 차단하며, 모든 컴포넌트 작업은 동일한 절차를 거칩니다.

## 완료 기준

### 1. 일관성 보장 — 모든 시각 값이 토큰만 참조

`src/` 내 아래 패턴 **0건**이어야 통과:

```bash
# raw 색상값 / 단위값
grep -rEn '#[0-9a-fA-F]{3,8}|rgb\(|hsl\(|rgba\(|hsla\(' src/

# Tailwind arbitrary 값 (색상·단위)
grep -rEn 'class=.*\[#|\[rgb|\[hsl|\[[0-9]+px|\[[0-9]+rem' src/
```

허용: Tailwind v4 CSS 변수 (`--color-*`, `--spacing-*` 등) 참조 및 JS/TS 토큰 import.

### 2. 하드코딩 자동 차단 — 도구 레벨에서 차단

- 위 패턴 탐지 시 lint/CI **exit code 1** 반환
- PR 머지 불가 (사람 리뷰 이전에 자동 차단)
- 검증: 테스트용 raw hex 삽입 → lint 실패 확인

### 3. 구현 프로세스 표준화 — 모든 컴포넌트가 4단계를 거침

- 모든 컴포넌트 PR에 **4단계 체크리스트** 포함 필수
- 체크리스트 미완성 상태로 머지된 컴포넌트 **0건**
- 검증: PR 템플릿 체크리스트 항목 수 확인

## 기술 스택

- **번들러:** Vite 6
- **UI:** React 19 + TypeScript 5
- **스타일:** Tailwind CSS v4
- **문서/테스트:** Storybook 8 (addon-designs + autodocs)

## 카파시 4원칙

### 원칙 1: Think Before Coding
- **막는 문제:** 잘못된 가정에서 시작된 구현
- **강제 방식:** 요청이 모호하면 구현 전 멈추고 질문. 추측한 내용을 확정된 사실처럼 서술 금지.

### 원칙 2: Simplicity First
- **막는 문제:** 요청 범위를 초과한 부풀리기
- **강제 방식:** 새로 만들기 전 기존 토큰·컴포넌트 재사용 여부 먼저 확인. 요청하지 않은 추상화·옵션·유연성 추가 금지.

### 원칙 3: Surgical Changes
- **막는 문제:** 요청 범위 밖 코드 변경
- **강제 방식:** 변경된 모든 줄이 요청과 1:1로 추적 가능해야 함. 인접 코드 정리·리팩터링 금지.

### 원칙 4: Goal-Driven Execution
- **막는 문제:** 검증 없이 완료 선언
- **강제 방식:** 작업 시작 전 측정 가능한 완료 조건 명시. 자체 검증 통과 전 "완료" 선언 금지.

---

## 표준 워크플로

모든 컴포넌트 작업은 아래 4단계를 순서대로 거친다.

```
Clarify → Reuse → Implement → Evaluate
 (원칙 1)  (원칙 2)  (원칙 3)    (원칙 4)
```

| 단계 | 대응 원칙 | 해야 할 일 |
|------|-----------|------------|
| **Clarify** | Think Before Coding | 요구사항·토큰·Figma 스펙 확인. 모호한 부분 질문 후 진행. |
| **Reuse** | Simplicity First | 기존 토큰·컴포넌트로 해결 가능한지 먼저 탐색. |
| **Implement** | Surgical Changes | 요청 범위만 구현. 변경 줄 전부 요청과 1:1 추적. |
| **Evaluate** | Goal-Driven Execution | 완료 기준 충족 여부 자체 검증. 기준 미달 시 Implement 재진입. |

## 강제 계약

이 CLAUDE.md는 권고가 아닌 계약이다. 4원칙은 아래 3중 레이어로 강제된다.

| 레이어 | 수단 | 역할 | 실패 시 |
|--------|------|------|---------|
| **1. 선언** | CLAUDE.md | 원칙·규칙·완료 기준 명시 | 계약 위반으로 간주 |
| **2. 절차** | 에이전트 | Clarify→Reuse→Implement→Evaluate 실행 | 해당 단계 재진입 |
| **3. 자동 차단** | hook | 토큰 외 값 탐지 시 exit code 2 반환 | 커밋·PR 자동 차단 |

---

## 토큰 규칙

모든 시각 값은 `src/tokens`의 토큰만 참조한다.

**금지**
- raw 색상값: `#RRGGBB`, `#RGB`, `rgb()`, `rgba()`, `hsl()`, `hsla()`
- raw 단위값: `12px`, `1.5rem` 직접 입력
- Tailwind arbitrary 값: `[#fff]`, `[12px]`, `[1.5rem]`

**허용**
- JS/TS 토큰 import: `import { colorPrimary } from '@/tokens'`
- Tailwind v4 CSS 변수 참조: `--color-*`, `--spacing-*`

---

## 에이전트 라우팅

작업 유형에 따라 담당 에이전트를 지정한다.

| 작업 유형 | 담당 에이전트 |
|-----------|--------------|
| Figma 스펙 분석·구현 | `figma-implementer` |
| 토큰 생성·수정·동기화 | `token-guardian` |
| 컴포넌트 구현 (토큰 기반) | `component-builder` |
| 검증 (6게이트 PASS/FAIL) | `design-reviewer` |

### 스킬 가이드

에이전트는 역할(무엇을), 스킬은 절차(어떻게)를 정의한다.

| 에이전트 | 역할 | 스킬 (절차) | 워크플로 단계 |
|----------|------|-------------|--------------|
| `figma-implementer` | Figma MCP → 스펙 추출·구현 | `/figma-to-code` | Clarify → Implement |
| `token-guardian` | 토큰 생성·수정·Figma 동기화 | `/sync-tokens` | Reuse |
| `component-builder` | 토큰 기반 컴포넌트 빌드 | `/new-component` | Implement |
| `design-reviewer` | 6게이트 PASS/FAIL 판정 | `/review-design` | Evaluate |

---

## Hook

`PreToolUse` → `.claude/hooks/check-hardcode.mjs`

- Matcher: `Edit|Write|MultiEdit`
- 대상: `.tsx/.jsx/.ts/.js/.css`
- 감지 패턴: raw hex/rgb/hsl 색상, raw px 문자열, Tailwind arbitrary `[값]`
- 위반 시: exit 2 → 커밋·PR 자동 차단
- 예외: `design-tokens.css`, `*.tokens.css`, 줄 끝 `/* token-exempt: <사유> */` 주석

