import { describe, it, expect } from 'vitest'
import { formatAmount, processMessage, buildTransferSummary } from '../screens/AiTransfer/aiEngine'
import type { Slots } from '../screens/AiTransfer/types'

const EMPTY: Slots = {
  recipient: null, bankName: null, accountNumber: null, amount: null,
  withdrawalAccount: null, withdrawalAccountNumber: null, accountHolder: null,
  transferMemo: null, isScheduled: false, scheduledDate: null,
}

// 슬롯 조합 헬퍼
const withBank    = (s?: Partial<Slots>): Slots => ({ ...EMPTY, bankName: '신한은행', ...s })
const withBankAcc = (s?: Partial<Slots>): Slots => ({ ...EMPTY, bankName: '신한은행', accountNumber: '123456789012', ...s })
const withAccAmt  = (s?: Partial<Slots>): Slots => ({ ...EMPTY, accountNumber: '123456789012', amount: 100000, ...s })

// ── formatAmount ─────────────────────────────────────────────
describe('formatAmount', () => {
  it('천 단위 미만',       () => expect(formatAmount(500)).toBe('500원'))
  it('천 단위',           () => expect(formatAmount(1000)).toBe('1,000원'))
  it('정확히 1만',        () => expect(formatAmount(10000)).toBe('1만원'))
  it('5만',              () => expect(formatAmount(50000)).toBe('5만원'))
  it('30만',             () => expect(formatAmount(300000)).toBe('30만원'))
  it('만 단위 나머지 있음', () => expect(formatAmount(15000)).toBe('15,000원'))
  it('정확히 1억',        () => expect(formatAmount(100000000)).toBe('1억원'))
  it('1억 5000만',       () => expect(formatAmount(150000000)).toBe('1억 5000만원'))
})

// ── 은행명 추출 (extractBankName via processMessage) ───────────
describe('은행명 추출', () => {
  it('전체 이름 — 신한은행', () => {
    const r = processMessage('신한은행으로 보내줘', withAccAmt(), false)
    expect(r.updatedSlots.bankName).toBe('신한은행')
  })

  it('alias 단독 — KB → KB국민은행', () => {
    const r = processMessage('KB로 보내줘', withAccAmt(), false)
    expect(r.updatedSlots.bankName).toBe('KB국민은행')
    expect(r.phase).toBe('verifying')
  })

  it('alias 단독 — 카카오 → 카카오뱅크', () => {
    const r = processMessage('카카오로 이체', withAccAmt(), false)
    expect(r.updatedSlots.bankName).toBe('카카오뱅크')
  })

  it('alias 단독 — 신한 → 신한은행', () => {
    const r = processMessage('신한으로 보내줘', withAccAmt(), false)
    expect(r.updatedSlots.bankName).toBe('신한은행')
  })

  it('alias 단독 — 하나 → 하나은행', () => {
    const r = processMessage('하나로 이체해줘', withAccAmt(), false)
    expect(r.updatedSlots.bankName).toBe('하나은행')
  })

  it('alias 단독 — 토스 → 토스뱅크', () => {
    const r = processMessage('토스로 보낼게', withAccAmt(), false)
    expect(r.updatedSlots.bankName).toBe('토스뱅크')
  })
})

// ── 금액 파싱 (parseAmount + parseKoreanAmount via processMessage) ──
describe('금액 파싱', () => {
  it('숫자+만 — 10만원', () => {
    const r = processMessage('10만원 보내줘', withBankAcc(), false)
    expect(r.updatedSlots.amount).toBe(100000)
  })

  it('숫자+원 — 200000원', () => {
    const r = processMessage('200000원 이체', withBankAcc(), false)
    expect(r.updatedSlots.amount).toBe(200000)
  })

  it('한글 수 — 삼십만원', () => {
    const r = processMessage('삼십만원 보내줘', withBankAcc(), false)
    expect(r.updatedSlots.amount).toBe(300000)
  })

  it('한글 수 — 오십만원만', () => {
    const r = processMessage('오십만원만 이체해줘', withBankAcc(), false)
    expect(r.updatedSlots.amount).toBe(500000)
  })

  it('한글 수 — 백만원', () => {
    const r = processMessage('백만원 보낼게요', withBankAcc(), false)
    expect(r.updatedSlots.amount).toBe(1000000)
  })

  it('한글 수 — 이백만원', () => {
    const r = processMessage('이백만원 이체', withBankAcc(), false)
    expect(r.updatedSlots.amount).toBe(2000000)
  })

  it('한글 수 — 이만오천원', () => {
    const r = processMessage('이만오천원이요', withBankAcc(), false)
    expect(r.updatedSlots.amount).toBe(25000)
  })
})

// ── 계좌번호 추출 ───────────────────────────────────────────────
describe('계좌번호 추출', () => {
  it('하이픈 포함 → 숫자만 정규화', () => {
    const r = processMessage('110-541-888293으로 보내줘', withBank({ amount: 100000 }), false)
    expect(r.updatedSlots.accountNumber).toBe('110541888293')
    expect(r.phase).toBe('verifying')
  })

  it('연속 숫자 10자리 이상 → 정상 추출', () => {
    const r = processMessage('1234567890123 계좌로', withBank({ amount: 100000 }), false)
    expect(r.updatedSlots.accountNumber).toBe('1234567890123')
  })

  it('짧은 숫자(10자리 미만) → 계좌번호 오류 응답', () => {
    const r = processMessage('12345 보내줘', EMPTY, false)
    expect(r.message).toContain('계좌번호가 올바르지 않아요')
    expect(r.phase).toBe('collecting')
  })
})

// ── 수취인 조회 ─────────────────────────────────────────────────
describe('수취인 조회', () => {
  it('1건 일치 → 슬롯 자동 세팅 + 금액 질문', () => {
    // 이세무: favoriteGroups에 NH농협은행 1건
    const r = processMessage('이세무한테 보내줘', EMPTY, false)
    expect(r.updatedSlots.accountNumber).toBe('201-345-678901')
    expect(r.updatedSlots.bankName).toBe('NH농협은행')
    expect(r.message).toContain('얼마를')
    expect(r.phase).toBe('collecting')
  })

  it('복수 일치 → selecting 단계 + 후보 반환', () => {
    // 김신한: recentTransfers에 3건
    const r = processMessage('김신한한테 보내줘', EMPTY, false)
    expect(r.phase).toBe('selecting')
    expect(r.candidates?.length).toBe(3)
    expect(r.message).toContain('김신한')
  })

  it('없는 이름 → 재입력 유도', () => {
    const r = processMessage('홍길동님한테 보내줘', EMPTY, false)
    expect(r.message).toContain('찾지 못했어요')
    expect(r.updatedSlots.recipient).toBeNull()
  })
})

// ── 긴 이름·별명(nickname) 검색 ────────────────────────────────
describe('긴 이름·별명 검색', () => {
  it('6자 이상 법인명 + 에게 — 대양할인마트에게', () => {
    // 패턴 상한 {2,20}으로 확장 후 동작 확인
    const r = processMessage('대양할인마트에게 보내줘', EMPTY, false)
    expect(r.updatedSlots.accountNumber).toBe('300-541-811111')
    expect(r.updatedSlots.bankName).toBe('신한은행')
    expect(r.message).toContain('얼마를')
    expect(r.phase).toBe('collecting')
  })

  it('별명 직접 입력 + 로 — 사조물류비납입계좌로 이체', () => {
    // extractRecipientName: nickname 스캔 → lookupRecipient: nick 매칭
    const r = processMessage('사조물류비납입계좌로 이체해줘', EMPTY, false)
    expect(r.updatedSlots.accountNumber).toBe('300-541-811111')
    expect(r.updatedSlots.bankName).toBe('KB국민은행')
    expect(r.message).toContain('얼마를')
    expect(r.phase).toBe('collecting')
  })

  it('별명 + 에게 조사 — 계좌별칭에게', () => {
    // 패턴이 "계좌별칭"을 추출 → lookupRecipient가 nickname으로 매칭
    const r = processMessage('계좌별칭에게 보내줘', EMPTY, false)
    expect(r.updatedSlots.accountNumber).toBe('300-541-811111')
    expect(r.updatedSlots.bankName).toBe('신한은행')
    expect(r.message).toContain('얼마를')
    expect(r.phase).toBe('collecting')
  })
})

// ── 예약이체 감지 ───────────────────────────────────────────────
describe('예약이체 감지', () => {
  it('예약이체 키워드만 → isScheduled=true, 날짜 질문', () => {
    const r = processMessage('예약이체로 해줘', withBankAcc({ amount: 100000 }), false)
    expect(r.updatedSlots.isScheduled).toBe(true)
    expect(r.updatedSlots.scheduledDate).toBeNull()
    expect(r.message).toContain('날짜를 알려주세요')
    expect(r.phase).toBe('collecting')
  })

  it('날짜 포함 → isScheduled=true, scheduledDate 세팅 후 verifying', () => {
    const r = processMessage('7월 15일 예약이체', withBankAcc({ amount: 100000 }), false)
    expect(r.updatedSlots.isScheduled).toBe(true)
    expect(r.updatedSlots.scheduledDate).toContain('7월')
    expect(r.phase).toBe('verifying')
  })
})

// ── 메모 추출 ───────────────────────────────────────────────────
describe('메모 추출', () => {
  it('"메모는 X" 형식 → transferMemo 세팅', () => {
    const r = processMessage('메모는 식비', withBankAcc({ amount: 100000 }), false)
    expect(r.updatedSlots.transferMemo).toBe('식비')
    expect(r.phase).toBe('verifying')
  })
})

// ── 슬롯 흐름 제어 ───────────────────────────────────────────────
describe('슬롯 흐름 제어', () => {
  it('비이체 발화(isFirst=true) → 안내 메시지', () => {
    const r = processMessage('잔액 조회해줘', EMPTY, true)
    expect(r.message).toContain('이체')
    expect(r.phase).toBe('collecting')
  })

  it('계좌번호 누락 → 계좌번호 질문', () => {
    // 은행만 있을 때 — 숫자 없는 메시지로 digit 오류 방지
    const r = processMessage('신한은행으로 보내줘', withBank({ amount: 100000 }), false)
    expect(r.message).toContain('계좌번호를 알려주세요')
    expect(r.phase).toBe('collecting')
  })

  it('금액 누락 → 금액 질문', () => {
    const r = processMessage('이체해줘', withBankAcc(), false)
    expect(r.message).toContain('얼마를 보낼까요')
    expect(r.phase).toBe('collecting')
  })

  it('모든 슬롯 완성 → verifying 단계', () => {
    const r = processMessage('신한은행 110-541-888293으로 50만원 보내줘', EMPTY, false)
    expect(r.updatedSlots.bankName).toBe('신한은행')
    expect(r.updatedSlots.accountNumber).toBe('110541888293')
    expect(r.updatedSlots.amount).toBe(500000)
    expect(r.phase).toBe('verifying')
  })
})

// ── buildTransferSummary ─────────────────────────────────────────
describe('buildTransferSummary', () => {
  const BASE_SLOTS: Slots = {
    ...EMPTY,
    bankName: '신한은행', accountNumber: '123456789012',
    amount: 300000, accountHolder: '홍길동',
    withdrawalAccount: '신한은행', withdrawalAccountNumber: '110-***-1234',
  }

  it('기본 필드 포함', () => {
    const s = buildTransferSummary(BASE_SLOTS)
    expect(s).toContain('홍길동')
    expect(s).toContain('신한은행')
    expect(s).toContain('30만원')
    expect(s).toContain('123456789012')
  })

  it('예약이체 포함 시 날짜 출력', () => {
    const s = buildTransferSummary({ ...BASE_SLOTS, isScheduled: true, scheduledDate: '7월 15일' })
    expect(s).toContain('예약이체')
    expect(s).toContain('7월 15일')
  })

  it('메모 포함 시 출력', () => {
    const s = buildTransferSummary({ ...BASE_SLOTS, transferMemo: '식비' })
    expect(s).toContain('식비')
  })

  it('예약/메모 없으면 미출력', () => {
    const s = buildTransferSummary(BASE_SLOTS)
    expect(s).not.toContain('예약이체')
    expect(s).not.toContain('메모')
  })
})
