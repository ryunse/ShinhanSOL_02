/**
 * CLAUDE.md 완료 기준 2 검증: 하드코딩 자동 차단
 * raw hex/px 삽입 → hook exit 2, 토큰 사용 → exit 0
 */
import { execSync } from 'child_process'
import { describe, it, expect } from 'vitest'

function runHook(fileContent: string, filePath = 'src/Test.tsx'): number {
  const payload = JSON.stringify({
    tool_name: 'Write',
    tool_input: { file_path: filePath, content: fileContent },
  })
  // 따옴표 충돌 방지: 파일로 전달
  try {
    execSync(
      `node .claude/hooks/check-hardcode.mjs`,
      { input: payload, stdio: ['pipe', 'pipe', 'pipe'] }
    )
    return 0
  } catch (err: unknown) {
    return (err as NodeJS.ErrnoException & { status: number }).status ?? 1
  }
}

// ── 차단 (exit 2) ────────────────────────────────────────────
describe('하드코딩 차단 — exit 2', () => {
  it('raw hex 3자리 (#fff)', () => {
    expect(runHook('className="bg-[#fff]"')).toBe(2)
  })

  it('raw hex 6자리 (#005DF9)', () => {
    expect(runHook('const c = "#005DF9"')).toBe(2)
  })

  it('raw hex 8자리 (#1625421A)', () => {
    expect(runHook('boxShadow: "#1625421A"')).toBe(2)
  })

  it('rgba() 색상', () => {
    expect(runHook('background: rgba(0, 0, 0, 0.5)')).toBe(2)
  })

  it('Tailwind arbitrary hex [#fff]', () => {
    expect(runHook('className="bg-[#fff] text-content"')).toBe(2)
  })

  it('Tailwind arbitrary px [16px]', () => {
    expect(runHook('className="w-[16px]"')).toBe(2)
  })

  it('인라인 스타일 px 문자열', () => {
    expect(runHook('style={{ height: "44px" }}')).toBe(2)
  })
})

// ── 허용 (exit 0) ────────────────────────────────────────────
describe('토큰 사용 허용 — exit 0', () => {
  it('Tailwind 토큰 클래스', () => {
    expect(runHook('<div className="bg-primary text-content rounded-md" />')).toBe(0)
  })

  it('CSS 변수 참조', () => {
    expect(runHook('color: var(--color-primary)')).toBe(0)
  })

  it('Tailwind 기본 스케일 (h-14, p-4)', () => {
    expect(runHook('className="h-14 px-4 gap-2 rounded-xl"')).toBe(0)
  })

  it('design-tokens.css 파일은 예외', () => {
    expect(runHook('#005DF9', 'src/tokens/design-tokens.css')).toBe(0)
  })

  it('*.tokens.css 파일은 예외', () => {
    expect(runHook('color: #fff', 'src/brand.tokens.css')).toBe(0)
  })

  it('token-exempt 주석 줄은 예외', () => {
    expect(runHook('const c = "#fff" /* token-exempt: 외부 라이브러리 */')).toBe(0)
  })

  it('SVG 속성 숫자 (px 없음)', () => {
    expect(runHook('<svg width="24" height="24" viewBox="0 0 24 24" />')).toBe(0)
  })

  it('비CSS 파일은 검사 안 함', () => {
    expect(runHook('#005DF9', 'README.md')).toBe(0)
  })
})
