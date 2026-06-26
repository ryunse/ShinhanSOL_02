import type { Slots, Candidate, QuickPick } from './types'
import { recentTransfers, favoriteGroups } from '../Transfer/mockData'

export const MY_ACCOUNTS = [
  { bank: '신한은행', displayNumber: '110-***-1234', isDefault: true },
  { bank: '신한은행', displayNumber: '110-***-5678', isDefault: false },
]

export const INITIAL_MESSAGE = '안녕하세요! 보내실 분이나 금액을 말씀해 주세요.'

const TRANSFER_KEYWORDS = ['보내', '이체', '송금', '입금', '전송', '드릴게', '줄게']
const NON_TRANSFER_KEYWORDS = ['잔액', '조회', '내역', '한도', '이자', '상품', '문의', '상담']

export const HIGH_RISK_EXPRESSIONS = ['전액', '전부', '잔액 모두', '잔액 다', '다 보내', '다 보낼', '몽땅', '다줘', '다 줘']
export const SINGLE_TRANSFER_LIMIT = 10_000_000

function isHighRiskAmount(text: string): boolean {
  return HIGH_RISK_EXPRESSIONS.some(expr => text.includes(expr))
}

const ALL_BANKS = [
  '신한은행', 'KB국민은행', '우리은행', '하나은행', 'IBK기업은행', 'NH농협은행',
  'SC제일은행', '카카오뱅크', '토스뱅크', '케이뱅크', '대구은행',
  '신한투자증권', 'KB증권', '미래에셋증권', '삼성증권', '키움증권', '하나증권',
]

const SHORT_BANK_MAP: Record<string, string> = {
  '신한': '신한은행', '국민': 'KB국민은행', 'KB': 'KB국민은행', '우리': '우리은행',
  '하나': '하나은행', '농협': 'NH농협은행', '기업': 'IBK기업은행',
  '카카오': '카카오뱅크', '토스': '토스뱅크',
}

export function formatAmount(n: number): string {
  if (n >= 100000000) {
    const eok = Math.floor(n / 100000000)
    const rest = n % 100000000
    return rest === 0 ? `${eok}억원` : `${eok}억 ${Math.floor(rest / 10000)}만원`
  }
  if (n >= 10000) {
    const man = Math.floor(n / 10000)
    const rest = n % 10000
    return rest === 0 ? `${man}만원` : `${n.toLocaleString()}원`
  }
  return `${n.toLocaleString()}원`
}

function detectTransferIntent(text: string): boolean {
  if (NON_TRANSFER_KEYWORDS.some(k => text.includes(k))) return false
  if (TRANSFER_KEYWORDS.some(k => text.includes(k))) return true
  // 계좌번호 + 금액 패턴도 이체 의도로 인식
  const hasAccount = /\d{3,4}[-]\d{3,4}[-]\d{4,8}/.test(text)
  const hasAmount = /\d+\s*(억|만|천|원)/.test(text)
  return hasAccount && hasAmount
}

// 순한글 수 표현 파싱 (예: 삼십만원 → 300000, 오십만원 → 500000)
function parseKoreanAmount(text: string): number | null {
  const KOR: Record<string, number> = {
    '일': 1, '이': 2, '삼': 3, '사': 4, '오': 5,
    '육': 6, '칠': 7, '팔': 8, '구': 9,
  }
  const m = text.match(/[일이삼사오육칠팔구십백천만억]+원/)
  if (!m) return null
  const s = m[0].replace(/원$/, '')
  let total = 0
  let cur: number | null = null
  for (const ch of s) {
    if (KOR[ch] !== undefined) {
      cur = KOR[ch]
    } else if (ch === '십') { total += (cur ?? 1) * 10;   cur = null }
    else if (ch === '백') {   total += (cur ?? 1) * 100;  cur = null }
    else if (ch === '천') {   total += (cur ?? 1) * 1000; cur = null }
    else if (ch === '만') {
      // total이 이미 있으면 cur 없이 곱함 (삼십만 = 30×10000), total=0이면 암묵적 1 (만원 = 1×10000)
      const c = cur !== null ? cur : (total === 0 ? 1 : 0)
      total = (total + c) * 10000; cur = null
    } else if (ch === '억') {
      const c = cur !== null ? cur : (total === 0 ? 1 : 0)
      total = (total + c) * 100000000; cur = null
    }
  }
  if (cur !== null) total += cur
  return total > 0 ? total : null
}

function parseAmount(text: string): number | null {
  let m = text.match(/(\d[\d,]*)억\s*(\d+)?만?\s*원?/)
  if (m) return parseInt(m[1].replace(/,/g, '')) * 100000000 + (m[2] ? parseInt(m[2]) * 10000 : 0)
  m = text.match(/(\d[\d,]*)만\s*원?/)
  if (m) return parseInt(m[1].replace(/,/g, '')) * 10000
  m = text.match(/(\d[\d,]*)천\s*원?/)
  if (m) return parseInt(m[1].replace(/,/g, '')) * 1000
  m = text.match(/(\d[\d,]+)\s*원/)
  if (m) return parseInt(m[1].replace(/,/g, ''))
  return parseKoreanAmount(text)
}

function extractBankName(text: string): string | null {
  for (const bank of ALL_BANKS) {
    if (text.includes(bank)) return bank
  }
  // 단축 alias 단독 사용 허용 (예: "KB", "카카오", "신한으로")
  for (const [short, full] of Object.entries(SHORT_BANK_MAP)) {
    if (text.includes(short)) return full
  }
  return null
}

function extractAccountNumber(text: string): string | null {
  // 하이픈 포함 패턴 → 하이픈 제거 후 10-16자리 검증
  const m = text.match(/\d{3,4}[-]\d{3,4}[-]\d{4,8}/)
  if (m) {
    const digits = m[0].replace(/-/g, '')
    return digits.length >= 10 && digits.length <= 16 ? digits : null
  }
  // 연속 숫자 10-16자리
  const m2 = text.match(/\b(\d{10,16})\b/)
  return m2 ? m2[1] : null
}

function parseScheduled(text: string): { isScheduled: boolean; scheduledDate: string | null } {
  const scheduledKeywords = ['예약이체', '예약', '나중에', '내일', '모레', '다음주', '다음 주', '내주', '다음달', '내달']
  if (!scheduledKeywords.some(k => text.includes(k))) return { isScheduled: false, scheduledDate: null }
  const dateMatch = text.match(/(\d{4}년\s*)?\d{1,2}월\s*\d{1,2}일/) ?? text.match(/내일|모레|다음\s*주\s*[월화수목금토일]요일?/)
  return { isScheduled: true, scheduledDate: dateMatch ? dateMatch[0] : null }
}

function parseMemo(text: string): string | null {
  const m = text.match(/메모[는을]?\s*["""']?([^\s"']{1,20})["""']?/) ?? text.match(/통장\s*표기[는을]?\s*["""']?([^\s"']{1,20})["""']?/)
  return m ? m[1] : null
}

function lookupRecipient(nameOrAlias: string): Candidate[] {
  const seen = new Set<string>()
  const results: Candidate[] = []
  for (const t of recentTransfers) {
    if (t.name.includes(nameOrAlias)) {
      const key = `${t.bank}:${t.accountLast4}`
      if (!seen.has(key)) { seen.add(key); results.push({ name: t.name, bank: t.bank, accountNumber: t.accountLast4 }) }
    }
  }
  for (const g of favoriteGroups) {
    for (const item of g.items) {
      const nick = (item as { nickname?: string }).nickname
      const matchesNick = nick ? nick.includes(nameOrAlias) : false
      if (item.name.includes(nameOrAlias) || matchesNick) {
        const key = `${item.bank}:${item.accountLast4}`
        if (!seen.has(key)) { seen.add(key); results.push({ name: item.name, bank: item.bank, accountNumber: item.accountLast4 }) }
      }
    }
  }
  return results
}

function extractRecipientName(text: string): string | null {
  // 조사 패턴 — 최대 20자로 확장해 법인명/긴 이름 대응
  const patterns = [
    /([가-힣]{2,20})에게/, /([가-힣]{2,20})한테/, /([가-힣]{2,20})께/,
    /([가-힣]{2,20})님/,
  ]
  for (const pat of patterns) {
    const m = text.match(pat)
    if (m) return m[1]
  }
  // 별명(nickname) 직접 포함 여부 — favoriteGroups만 nickname 보유
  for (const g of favoriteGroups) {
    for (const item of g.items) {
      const nick = (item as { nickname?: string }).nickname
      if (nick && text.includes(nick)) return nick
    }
  }
  // 알려진 연락처 이름 직접 포함 여부
  const allNames = [
    ...recentTransfers.map(t => t.name),
    ...favoriteGroups.flatMap(g => g.items.map(i => i.name)),
  ]
  for (const name of allNames) {
    if (text.includes(name)) return name
  }
  return null
}

export interface EngineResult {
  message: string
  updatedSlots: Slots
  phase: 'collecting' | 'selecting' | 'verifying'
  candidates?: Candidate[]
  highRisk?: boolean
}

export function processMessage(text: string, currentSlots: Slots, isFirst: boolean): EngineResult {
  const slots = { ...currentSlots }

  if (isFirst && !detectTransferIntent(text)) {
    return {
      message: '이체, 송금 관련 요청을 도와드릴 수 있어요.\n이체하실 분이나 금액을 말씀해 주세요.',
      updatedSlots: slots,
      phase: 'collecting',
    }
  }

  // 슬롯 추출
  if (!slots.amount) {
    if (isHighRiskAmount(text) && !parseAmount(text)) {
      return {
        message: '전체 잔액을 이체하려고 하세요? 금액을 직접 확인 후 입력해 주세요.',
        updatedSlots: slots,
        phase: 'collecting',
        highRisk: true,
      }
    }
    const amount = parseAmount(text)
    if (amount) {
      if (amount > SINGLE_TRANSFER_LIMIT) {
        return {
          message: `1회 이체한도(${formatAmount(SINGLE_TRANSFER_LIMIT)})를 초과해요. 1,000만원 이하로 입력해 주세요.`,
          updatedSlots: slots,
          phase: 'collecting',
        }
      }
      slots.amount = amount
    }
  }
  if (!slots.bankName) {
    const bank = extractBankName(text)
    if (bank) slots.bankName = bank
  }
  if (!slots.accountNumber) {
    const acct = extractAccountNumber(text)
    if (acct) {
      slots.accountNumber = acct
    } else if (text.match(/\d/) && !slots.recipient) {
      // 숫자가 포함됐지만 계좌번호 형식 불일치
      return {
        message: '입력하신 계좌번호가 올바르지 않아요. 계좌번호를 다시 확인해 주세요.',
        updatedSlots: slots,
        phase: 'collecting',
      }
    }
  }
  if (!slots.recipient && !slots.accountNumber) {
    const name = extractRecipientName(text)
    if (name) slots.recipient = name
  }

  // 예약이체 감지
  if (!slots.isScheduled) {
    const { isScheduled, scheduledDate } = parseScheduled(text)
    if (isScheduled) {
      slots.isScheduled = true
      if (scheduledDate) slots.scheduledDate = scheduledDate
    }
  }

  // 메모 감지
  if (!slots.transferMemo) {
    const memo = parseMemo(text)
    if (memo) slots.transferMemo = memo
  }

  // 수취인 조회
  if (slots.recipient && !slots.accountNumber) {
    const candidates = lookupRecipient(slots.recipient)
    if (candidates.length === 0) {
      return {
        message: '받는 사람을 찾지 못했어요. 계좌번호나 받는 사람을 입력해 주세요.',
        updatedSlots: { ...slots, recipient: null },
        phase: 'collecting',
      }
    }
    if (candidates.length === 1) {
      slots.bankName = slots.bankName ?? candidates[0].bank
      slots.accountNumber = candidates[0].accountNumber
      slots.recipient = candidates[0].name
    } else {
      return {
        message: `${slots.recipient}님 계좌가 여러 개예요. 어느 계좌로 보낼까요?`,
        updatedSlots: slots,
        phase: 'selecting',
        candidates,
      }
    }
  }

  // 출금계좌 자동 설정 (기본계좌)
  if (!slots.withdrawalAccount) {
    const def = MY_ACCOUNTS.find(a => a.isDefault)!
    slots.withdrawalAccount = def.bank
    slots.withdrawalAccountNumber = def.displayNumber
  }

  // 누락 슬롯 질문 (스키마 aiPromptIfMissing 기준)
  if (!slots.accountNumber) {
    return { message: '받을 분의 계좌번호를 알려주세요.', updatedSlots: slots, phase: 'collecting' }
  }
  if (!slots.bankName) {
    return { message: '어느 은행으로 보낼까요? (예: 신한, 국민, 하나, 우리 등)', updatedSlots: slots, phase: 'collecting' }
  }
  if (!slots.amount) {
    return { message: '얼마를 보낼까요?', updatedSlots: slots, phase: 'collecting' }
  }

  // 예약이체: 날짜 미입력 시 추가 수집
  if (slots.isScheduled && !slots.scheduledDate) {
    return { message: '예약이체 날짜를 알려주세요. (예: 7월 15일)', updatedSlots: slots, phase: 'collecting' }
  }

  return {
    message: '잠깐, 예금주를 확인할게요...',
    updatedSlots: slots,
    phase: 'verifying',
  }
}

export async function verifyAccountHolder(
  _bankName: string,
  accountNumber: string,
  recipientName: string | null,
): Promise<{ holder: string | null; mismatch: boolean }> {
  await new Promise(r => setTimeout(r, 1200))

  const allAccounts = [
    ...recentTransfers,
    ...favoriteGroups.flatMap(g => g.items),
  ]
  const found = allAccounts.find(a => a.accountLast4 === accountNumber)
  if (found) {
    const mismatch =
      recipientName !== null &&
      !found.name.includes(recipientName) &&
      !recipientName.includes(found.name)
    return { holder: found.name, mismatch }
  }

  return { holder: '홍길동', mismatch: false }
}

export function getInitialQuickPicks(): QuickPick[] {
  return recentTransfers.map(t => ({ name: t.name, bank: t.bank, accountNumber: t.accountLast4 }))
}

export function buildTransferSummary(slots: Slots): string {
  const lines = [
    `받는 분: ${slots.accountHolder ?? slots.recipient ?? '-'}`,
    `은행: ${slots.bankName}`,
    `계좌번호: ${slots.accountNumber}`,
    `이체금액: ${formatAmount(slots.amount!)}`,
    `출금계좌: ${slots.withdrawalAccount} ${slots.withdrawalAccountNumber}`,
    ...(slots.isScheduled ? [`예약이체: ${slots.scheduledDate ?? '날짜 미확정'}`] : []),
    ...(slots.transferMemo ? [`메모: ${slots.transferMemo}`] : []),
  ]
  return `이체정보를 입력했어요.\n\n${lines.map(l => `• ${l}`).join('\n')}\n\n받는 사람, 계좌번호, 금액을 확인한 후 이체를 진행해 주세요.`
}
