# 토큰 구조

모든 시각 값의 SSOT. `design-tokens.css`의 `@theme {}` 블록이 기준이다.  
raw 값(hex, px 등)은 이 파일 안에서만 허용 — 컴포넌트에서 직접 사용 금지.

## Figma → 토큰 매핑

### 색상

| Figma 변수 | 토큰 | 값 |
|-----------|------|-----|
| 01 Primary/100 | `--color-primary-100` | `#EFF5FF` |
| 01 Primary/200 | `--color-primary-200` | `#E5EEFF` |
| 01 Primary/300 | `--color-primary-300` | `#CDE0FF` |
| 01 Primary/700 | `--color-primary-700` / `--color-primary-hover` | `#2670FF` |
| 01 Primary/800 | `--color-primary-800` / `--color-primary` | `#005DF9` |
| 02 Greyscale/100 | `--color-grey-100` / `--color-surface-raised` | `#F3F6FB` |
| 02 Greyscale/200 | `--color-grey-200` / `--color-surface-overlay` | `#E7EDF6` |
| 02 Greyscale/300 | `--color-grey-300` / `--color-border` | `#DCE2ED` |
| 02 Greyscale/400 | `--color-grey-400` / `--color-border-strong` | `#C7CEDC` |
| 02 Greyscale/500 | `--color-grey-500` / `--color-content-disabled` | `#8B95A9` |
| 02 Greyscale/600 | `--color-grey-600` / `--color-content-subtle` | `#576072` |
| 02 Greyscale/700 | `--color-grey-700` | `#373E4D` |
| 02 Greyscale/800 | `--color-grey-800` | `#242A34` |
| 02 Greyscale/900 | `--color-grey-900` / `--color-content` | `#121315` |
| 03 Semantic/Yellow | `--color-warning` | `#FEDA4A` |
| 04 Semantic/Red | `--color-error` | `#D61111` |
| 03 Secondary/Navy | `--color-navy` | `#2D4776` |

### 타이포그래피

| Figma 변수 | 토큰 | 폰트 | 크기 | 굵기 | 행간 |
|-----------|------|------|------|------|------|
| Heading/Headline 1/28 B | `--text-headline-1` + `font-bold` | Pretendard | 28px | 700 | 40px |
| Heading/Headline 1/28 SB | `--text-headline-1` + `font-semibold` | Pretendard | 28px | 600 | 40px |
| Heading/Title 1/22 B | `--text-title-1` + `font-bold` | Pretendard | 22px | 700 | 32px |
| Heading/Title 2/20 SB | `--text-title-2` + `font-semibold` | Pretendard | 20px | 600 | 28px |
| Heading/Title 3/18 SB | `--text-title-3` + `font-semibold` | Pretendard | 18px | 600 | 26px |
| Heading/Title 4/16 SB | `--text-title-4` + `font-semibold` | Pretendard | 16px | 600 | 24px |
| Body/Body 1/16 SB | `--text-body-1` + `font-semibold` | Pretendard | 16px | 600 | 24px |
| Body/Body 1/16 R | `--text-body-1` + `font-normal` | Pretendard | 16px | 400 | 24px |
| Body/Body 2/14 SB | `--text-body-2` + `font-semibold` | Pretendard | 14px | 600 | 20px |
| Body/Body 2/14 R | `--text-body-2` + `font-normal` | Pretendard | 14px | 400 | 20px |
| Caption/Caption 1/13 R | `--text-caption-1` + `font-normal` | Pretendard | 13px | 400 | 20px |
| Caption/Caption 2/12 R | `--text-caption-2` + `font-normal` | Pretendard | 12px | 400 | 20px |
| Appbar/Appbar 2/16M | `--text-appbar` + `font-medium` + `font-brand` | OneShinhan | 16px | 500 | 24px |
| T6(14.24)/Light | `--text-t6` + `font-light` + `font-brand` | OneShinhan | 14px | 300 | 24px |

자간: 모든 한국어 텍스트 `tracking-korean` (`-0.5px`) 공통 적용.

### 그림자

| Figma 변수 | 토큰 | 값 |
|-----------|------|-----|
| shaeow_2 | `--shadow-base` | `0 2px 6px rgba(22,37,66,0.10)` |

## 네이밍 규칙

```
--{category}-{semantic-name}
```

| 카테고리 | 접두사 | Tailwind 유틸리티 예시 |
|---------|--------|----------------------|
| 색상 | `--color-` | `bg-primary`, `text-content`, `border-border` |
| 텍스트 크기 | `--text-` | `text-headline-1`, `text-body-2` |
| 행간 | `--leading-` | `leading-body`, `leading-caption` |
| 자간 | `--tracking-` | `tracking-korean` |
| 반경 | `--radius-` | `rounded-md`, `rounded-full` |
| 그림자 | `--shadow-` | `shadow-base` |
| 폰트 패밀리 | `--font-` | `font-sans`, `font-brand` |
| 브레이크포인트 | `--breakpoint-` | `sm:`, `md:`, `lg:` |

## Figma 동기화

변수 변경 시 `/sync-tokens` 실행 → `token-guardian`이 `get_variable_defs`로 추출 후 이 파일 업데이트.
