#!/usr/bin/env node
/**
 * PreToolUse hook — 토큰 외 시각 값(raw hex/rgb/hsl/px, Tailwind arbitrary) 감지 시 exit 2 차단.
 * 예외: design-tokens.css, *.tokens.css, 줄 끝 `token-exempt: <사유>` 주석.
 */

import { readFileSync } from 'fs';

const TARGET_EXT = /\.(tsx|jsx|ts|js|css)$/;
const EXEMPT_SUFFIX = ['design-tokens.css'];
const EXEMPT_EXT_SUFFIX = '.tokens.css';
const EXEMPT_PATH = /__(tests|mocks)__|\.(test|spec)\.(tsx?|jsx?)$/;
const EXEMPT_INLINE = /token-exempt:/;

const PATTERNS = [
  { re: /#[0-9a-fA-F]{3,8}\b/,           label: 'raw hex 색상' },
  { re: /rgba?\s*\(/,                      label: 'raw rgb/rgba 색상' },
  { re: /hsla?\s*\(/,                      label: 'raw hsl/hsla 색상' },
  { re: /\[#[0-9a-fA-F]/,                  label: 'Tailwind arbitrary hex' },
  { re: /\[rgba?\s*\(/,                    label: 'Tailwind arbitrary rgb' },
  { re: /\[hsla?\s*\(/,                    label: 'Tailwind arbitrary hsl' },
  { re: /\[\d+(?:\.\d+)?px/,              label: 'Tailwind arbitrary px' },
  { re: /\[\d+(?:\.\d+)?rem/,             label: 'Tailwind arbitrary rem' },
  { re: /['"`]\d+(?:\.\d+)?px['"`]/,      label: 'raw px 문자열 (인라인 스타일)' },
];

const PATTERNS_CSS_ONLY = [
  { re: /:\s*\d+(?:\.\d+)?px\b/,          label: 'CSS raw px 값' },
];

function extractTarget(toolName, toolInput) {
  if (toolName === 'Write') {
    return { path: toolInput.file_path ?? '', content: toolInput.content ?? '' };
  }
  if (toolName === 'Edit') {
    return { path: toolInput.file_path ?? '', content: toolInput.new_string ?? '' };
  }
  if (toolName === 'MultiEdit') {
    const edits = Array.isArray(toolInput.edits) ? toolInput.edits : [];
    return { path: toolInput.file_path ?? '', content: edits.map(e => e.new_string ?? '').join('\n') };
  }
  return null;
}

function isExempt(filePath) {
  if (EXEMPT_SUFFIX.some(s => filePath.endsWith(s))) return true;
  if (filePath.endsWith(EXEMPT_EXT_SUFFIX)) return true;
  if (EXEMPT_PATH.test(filePath)) return true;
  return false;
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { raw += chunk; });
process.stdin.on('end', () => {
  let parsed;
  try { parsed = JSON.parse(raw); } catch { process.exit(0); }

  const { tool_name, tool_input } = parsed;
  const target = extractTarget(tool_name, tool_input ?? {});
  if (!target) process.exit(0);

  const { path, content } = target;
  if (!TARGET_EXT.test(path)) process.exit(0);
  if (isExempt(path)) process.exit(0);

  const isCss = path.endsWith('.css');
  const patterns = isCss ? [...PATTERNS, ...PATTERNS_CSS_ONLY] : PATTERNS;

  const violations = [];
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (EXEMPT_INLINE.test(line)) continue;
    for (const { re, label } of patterns) {
      if (re.test(line)) {
        violations.push(`  줄 ${i + 1}: [${label}] ${line.trim().slice(0, 80)}`);
        break;
      }
    }
  }

  if (violations.length === 0) process.exit(0);

  const msg = [
    '🚫 하드코딩 차단 — 토큰 외 시각 값이 감지되었습니다.',
    `파일: ${path}`,
    '',
    ...violations,
    '',
    '수정 방법:',
    '  색상  → src/tokens/design-tokens.css의 --color-* 토큰 사용 (예: bg-primary, text-content)',
    '  간격  → Tailwind 기본 스케일 또는 --spacing-* 토큰 사용 (예: p-4, gap-2)',
    '  예외  → 줄 끝에 `/* token-exempt: <사유> */` 추가',
    '  토큰 추가 필요 → /sync-tokens 또는 token-guardian 에이전트 호출',
  ].join('\n');

  process.stdout.write(msg + '\n');
  process.exit(2);
});
