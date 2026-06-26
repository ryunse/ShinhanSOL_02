import { useState, useRef, useEffect } from 'react'
import { AppBar } from '../../components/AppBar'
import type { Slots, ChatMessage, TransferData, AgentPhase, Candidate, QuickPick } from './types'
import {
  processMessage, verifyAccountHolder, buildTransferSummary,
  formatAmount, INITIAL_MESSAGE, MY_ACCOUNTS, getInitialQuickPicks,
} from './aiEngine'

// ─── 워크플로우 스텝 설정 ────────────────────────────────────────────────────

const FLOW_STEPS = [
  { screenId: 'N_TR_AI_010101', label: '입금대상' },
  { screenId: 'N_TR_AI_010102', label: '금액 입력' },
  { screenId: 'N_TR_AI_010104', label: '이체 확인' },
  { screenId: 'N_TR_AI_010106', label: '완료' },
]

function getStepIndex(phase: AgentPhase, slots: Slots): number {
  if (phase === 'complete') return 3
  if (phase === 'ready' || phase === 'confirming' || phase === 'verifying') return 2
  if (slots.bankName && slots.accountNumber) return 1
  return 0
}

// ─── 서브 컴포넌트 ────────────────────────────────────────────────────────────

function AiAvatar() {
  return (
    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-content-inverse text-caption-2 font-bold shrink-0 mr-2 mt-0.5">
      AI
    </div>
  )
}

function FlowStepBar({ stepIndex }: { stepIndex: number }) {
  return (
    <div className="flex items-end px-5 pt-2 pb-3 border-b border-border shrink-0">
      {FLOW_STEPS.map((step, i) => (
        <div key={step.screenId} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <div className={`transition-all duration-300 rounded-full ${
              i < stepIndex  ? 'w-2 h-2 bg-primary' :
              i === stepIndex ? 'w-2.5 h-2.5 bg-primary ring-2 ring-primary/30' :
              'w-2 h-2 bg-border'
            }`} />
            <span className={`text-caption-2 whitespace-nowrap transition-colors duration-300 ${
              i < stepIndex  ? 'text-primary/60' :
              i === stepIndex ? 'text-primary font-semibold' :
              'text-content-disabled'
            }`}>
              {step.label}
            </span>
          </div>
          {i < FLOW_STEPS.length - 1 && (
            <div className={`flex-1 h-px mx-1.5 mb-4 transition-colors duration-300 ${
              i < stepIndex ? 'bg-primary/40' : 'bg-border'
            }`} />
          )}
        </div>
      ))}
    </div>
  )
}

type PendingConfirm = {
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmOptionsBar({ confirm }: { confirm: PendingConfirm }) {
  return (
    <div className="px-4 pb-3 pt-1 flex gap-2 shrink-0 border-t border-border">
      <button
        onClick={confirm.onCancel}
        className="flex-1 h-11 rounded-xl border border-border text-body-2 font-medium text-content tracking-korean"
      >
        {confirm.cancelLabel}
      </button>
      <button
        onClick={confirm.onConfirm}
        className="flex-1 h-11 rounded-xl bg-primary text-body-2 font-semibold text-content-inverse tracking-korean"
      >
        {confirm.confirmLabel}
      </button>
    </div>
  )
}

function ConfirmCard({
  data, confirmed, onConfirm, onChangeWithdrawal,
}: {
  data: TransferData
  confirmed: boolean
  onConfirm: () => void
  onChangeWithdrawal?: () => void
}) {
  const rows: [string, string, boolean][] = [
    ['입금은행', data.bankName, false],
    ['입금계좌', data.accountNumber, false],
    ['예금주', data.accountHolder, false],
    ['이체금액', formatAmount(data.amount), true],
    ['수수료', data.fee === 0 ? '면제' : `${data.fee.toLocaleString()}원`, false],
    ...(data.transferMemo ? [['메모', data.transferMemo, false] as [string, string, boolean]] : []),
    ...(data.isScheduled ? [['예약일', data.scheduledDate ?? '미확정', false] as [string, string, boolean]] : []),
  ]
  return (
    <div className="bg-surface border border-border rounded-xl rounded-tl-sm p-4">
      <p className="text-body-2 font-semibold text-content tracking-korean mb-3">이체정보를 확인해 주세요</p>
      <div className="flex flex-col gap-2 mb-3">
        {/* 출금계좌 — 변경 버튼 별도 렌더 */}
        <div className="flex justify-between items-center">
          <span className="text-caption-1 text-content-subtle tracking-korean">출금계좌</span>
          <div className="flex items-center gap-2">
            <span className="text-caption-1 font-medium text-content tracking-korean">
              {data.withdrawalAccount} {data.withdrawalAccountNumber}
            </span>
            {onChangeWithdrawal && !confirmed && (
              <button onClick={onChangeWithdrawal} className="text-caption-2 text-primary font-semibold">
                변경
              </button>
            )}
          </div>
        </div>
        {rows.map(([label, value, highlight]) => (
          <div key={label} className="flex justify-between items-center">
            <span className="text-caption-1 text-content-subtle tracking-korean">{label}</span>
            <span className={`text-caption-1 font-medium tracking-korean ${highlight ? 'text-primary' : 'text-content'}`}>
              {value}
            </span>
          </div>
        ))}
      </div>
      <p className="text-caption-2 text-content-disabled tracking-korean mb-3" style={{ lineHeight: '1.5' }}>
        AI가 입력한 이체정보입니다. 받는 사람, 계좌번호, 금액을 확인 후 이체하기를 눌러주세요.
      </p>
      {confirmed ? (
        <div className="w-full h-10 flex items-center justify-center bg-surface-raised rounded-md">
          <div className="flex gap-1 items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-content-disabled animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-content-disabled animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-content-disabled animate-bounce" />
          </div>
        </div>
      ) : (
        <button
          onClick={onConfirm}
          className="w-full h-10 bg-primary rounded-md text-body-2 font-semibold text-content-inverse tracking-korean"
        >
          이체하기
        </button>
      )}
    </div>
  )
}

function CompleteCard({ data, success = true }: { data: TransferData; success?: boolean }) {
  return (
    <div className="bg-surface border border-border rounded-xl rounded-tl-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${success ? 'bg-primary' : 'bg-error'}`}>
          {success ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2.5 7l3 3 6-6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M4 4l6 6M10 4l-6 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </div>
        <span className="text-body-2 font-semibold text-content tracking-korean">
          {success ? '이체 완료' : '이체 실패'}
        </span>
      </div>
      <div className="bg-surface-raised rounded-xl p-3 mb-3">
        <p className="text-title-3 font-bold text-content tracking-korean text-center mb-1">
          {formatAmount(data.amount)}
        </p>
        <p className="text-caption-1 text-content-subtle tracking-korean text-center">
          {data.bankName} · {data.accountHolder}
        </p>
      </div>
      <p className="text-caption-2 text-content-disabled tracking-korean" style={{ lineHeight: '1.5' }}>
        {success
          ? '인증 완료 후 이체가 처리되었습니다.'
          : '이체 처리 중 오류가 발생했어요. 다시 시도해 주세요.'}
      </p>
    </div>
  )
}

function WithdrawalPickerSheet({
  onSelect, onClose,
}: {
  onSelect: (account: { bank: string; displayNumber: string }) => void
  onClose: () => void
}) {
  return (
    <div
      className="absolute inset-0 bg-black/50 z-20 flex items-end"
      onClick={onClose}
    >
      <div
        className="w-full bg-surface rounded-t-2xl px-5 pt-5 pb-8"
        onClick={e => e.stopPropagation()}
      >
        <p className="text-body-1 font-semibold text-content tracking-korean mb-4">출금계좌 선택</p>
        <div className="flex flex-col">
          {MY_ACCOUNTS.map((a, i) => (
            <button
              key={i}
              onClick={() => onSelect(a)}
              className="flex items-center justify-between py-3.5 border-b border-border last:border-0"
            >
              <div className="text-left">
                <p className="text-body-2 font-medium text-content tracking-korean">{a.bank}</p>
                <p className="text-caption-1 text-content-subtle tracking-korean mt-0.5">{a.displayNumber}</p>
              </div>
              {a.isDefault && (
                <span className="text-caption-2 text-primary font-medium tracking-korean">기본계좌</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── 메인 화면 ────────────────────────────────────────────────────────────────

interface AiTransferScreenProps {
  onRequestAuth: (data: TransferData) => void
  onBack: () => void
  authCompleted: boolean
}

const EMPTY_SLOTS: Slots = {
  recipient: null, bankName: null, accountNumber: null,
  amount: null, withdrawalAccount: null, withdrawalAccountNumber: null, accountHolder: null,
  transferMemo: null, isScheduled: false, scheduledDate: null,
}

export function AiTransferScreen({ onRequestAuth, onBack, authCompleted }: AiTransferScreenProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 0, role: 'agent', text: INITIAL_MESSAGE, quickPicks: getInitialQuickPicks(),
  }])
  const [slots, setSlots] = useState<Slots>(EMPTY_SLOTS)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [phase, setPhase] = useState<AgentPhase>('collecting')
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [confirmTapped, setConfirmTapped] = useState(false)
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null)
  const [withdrawalPickerOpen, setWithdrawalPickerOpen] = useState(false)
  const readyDataRef = useRef<TransferData | null>(null)
  const nextId = useRef(1)
  const bottomRef = useRef<HTMLDivElement>(null)
  const authHandledRef = useRef(false)

  const isFirst = messages.length === 1
  const stepIndex = getStepIndex(phase, slots)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping, pendingConfirm])

  useEffect(() => {
    if (authCompleted && readyDataRef.current && !authHandledRef.current) {
      authHandledRef.current = true
      const data = readyDataRef.current
      setMessages(prev => [...prev, { id: nextId.current++, role: 'agent', variant: 'complete', data }])
      setPhase('complete')
    }
  }, [authCompleted])

  function addMsg(role: 'user' | 'agent', text: string) {
    setMessages(prev => [...prev, { id: nextId.current++, role, text }])
  }

  function makeTransferData(s: Slots): TransferData {
    const def = MY_ACCOUNTS.find(a => a.isDefault)!
    return {
      recipient: s.accountHolder ?? s.recipient ?? '',
      bankName: s.bankName!,
      accountNumber: s.accountNumber!,
      amount: s.amount!,
      withdrawalAccount: s.withdrawalAccount ?? def.bank,
      withdrawalAccountNumber: s.withdrawalAccountNumber ?? def.displayNumber,
      accountHolder: s.accountHolder ?? '',
      fee: 0,
      transferMemo: s.transferMemo ?? undefined,
      isScheduled: s.isScheduled,
      scheduledDate: s.scheduledDate ?? undefined,
    }
  }

  // N_TR_AI_010104: verifyAccountHolder 성공 시 ConfirmCard 표시
  function proceedToReady(finalSlots: Slots) {
    addMsg('agent', buildTransferSummary(finalSlots))
    const td = makeTransferData(finalSlots)
    readyDataRef.current = td
    setMessages(prev => [...prev, { id: nextId.current++, role: 'agent', variant: 'confirm', data: td }])
    setPhase('ready')
    setIsTyping(false)
  }

  // verifying → ready 또는 confirming(mismatch)
  async function runVerification(s: Slots) {
    const { holder, mismatch } = await verifyAccountHolder(s.bankName!, s.accountNumber!, s.recipient)

    if (!holder) {
      // E010104_01: HOLDER_NOT_FOUND
      addMsg('agent', '계좌 정보를 확인할 수 없어요. 계좌번호와 은행명을 다시 확인해 주세요.')
      setSlots(prev => ({ ...prev, bankName: null, accountNumber: null }))
      setPhase('collecting')
      setIsTyping(false)
      return
    }

    const finalSlots = { ...s, accountHolder: holder }
    setSlots(finalSlots)
    setIsTyping(false)

    if (mismatch) {
      // E010104_02: HOLDER_NAME_MISMATCH → confirmOptions
      addMsg('agent', `입력하신 이름(${s.recipient ?? ''})과 예금주명(${holder})이 달라요. 계속 진행할까요?`)
      setPhase('confirming')
      setPendingConfirm({
        confirmLabel: '네, 진행할게요',
        cancelLabel: '다시 확인할게요',
        onConfirm: () => {
          setPendingConfirm(null)
          proceedToReady(finalSlots)
        },
        onCancel: () => {
          setPendingConfirm(null)
          setSlots(prev => ({ ...prev, bankName: null, accountNumber: null }))
          addMsg('agent', '계좌번호와 은행명을 다시 알려주세요.')
          setPhase('collecting')
        },
      })
      return
    }

    proceedToReady(finalSlots)
  }

  async function handleSend(text: string = input) {
    const trimmed = text.trim()
    if (!trimmed || isTyping) return
    setInput('')
    addMsg('user', trimmed)
    setIsTyping(true)

    await new Promise(r => setTimeout(r, 600))

    const result = processMessage(trimmed, slots, isFirst)
    setSlots(result.updatedSlots)
    addMsg('agent', result.message)

    if (result.phase === 'selecting' && result.candidates) {
      setCandidates(result.candidates)
      setPhase('selecting')
      setIsTyping(false)
    } else if (result.phase === 'verifying') {
      setPhase('verifying')
      await runVerification(result.updatedSlots)
    } else {
      setPhase('collecting')
      setIsTyping(false)
    }
  }

  async function handleSelectCandidate(candidate: Candidate) {
    addMsg('user', `${candidate.bank} 계좌로 보낼게요`)
    setCandidates([])
    setIsTyping(true)

    const newSlots: Slots = {
      ...slots,
      recipient: candidate.name,
      bankName: slots.bankName ?? candidate.bank,
      accountNumber: candidate.accountNumber,
    }
    setSlots(newSlots)

    await new Promise(r => setTimeout(r, 600))

    if (newSlots.amount) {
      addMsg('agent', '잠깐, 예금주를 확인할게요...')
      setPhase('verifying')
      await runVerification(newSlots)
    } else {
      addMsg('agent', '얼마를 보낼까요?')
      setPhase('collecting')
      setIsTyping(false)
    }
  }

  function handleConfirmTap() {
    if (!readyDataRef.current) return
    setConfirmTapped(true)
    onRequestAuth(readyDataRef.current)
  }

  async function handleQuickPick(pick: QuickPick) {
    setMessages(prev => prev.map(m => m.id === 0 ? { ...m, quickPicks: undefined } : m))
    addMsg('user', `${pick.name} (${pick.bank})`)
    const newSlots: Slots = { ...slots, recipient: pick.name, bankName: pick.bank, accountNumber: pick.accountNumber }
    setSlots(newSlots)
    setIsTyping(true)
    await new Promise(r => setTimeout(r, 500))
    if (!newSlots.amount) {
      addMsg('agent', '얼마를 보낼까요?')
      setPhase('collecting')
      setIsTyping(false)
    } else {
      addMsg('agent', '잠깐, 예금주를 확인할게요...')
      setPhase('verifying')
      await runVerification(newSlots)
    }
  }

  function handleWithdrawalChange(account: { bank: string; displayNumber: string }) {
    if (!readyDataRef.current) return
    const newData: TransferData = {
      ...readyDataRef.current,
      withdrawalAccount: account.bank,
      withdrawalAccountNumber: account.displayNumber,
    }
    readyDataRef.current = newData
    setMessages(prev => prev.map(m => m.variant === 'confirm' ? { ...m, data: newData } : m))
    setWithdrawalPickerOpen(false)
  }

  const slotChips = [
    slots.recipient && { label: slots.recipient },
    slots.bankName && { label: slots.bankName },
    slots.amount && { label: formatAmount(slots.amount) },
    slots.isScheduled && { label: slots.scheduledDate ? `예약 ${slots.scheduledDate}` : '예약이체' },
  ].filter(Boolean) as { label: string }[]

  const inputVisible = phase === 'collecting'
  const showCandidates = phase === 'selecting' && candidates.length > 0 && !isTyping
  const showConfirmOptions = pendingConfirm !== null && !isTyping

  return (
    <div className="flex flex-col h-full bg-surface relative">

      {/* 상태바 */}
      <div className="h-11 flex items-center justify-between px-5 shrink-0">
        <span className="text-caption-1 font-semibold text-content">9:41</span>
        <span className="text-caption-2 font-semibold text-content">100%</span>
      </div>

      <AppBar title="AI이체" onBack={onBack} />

      {/* 워크플로우 스텝 바 */}
      <FlowStepBar stepIndex={stepIndex} />

      {/* 슬롯 요약 칩 */}
      {slotChips.length > 0 && phase !== 'ready' && phase !== 'complete' && (
        <div className="flex gap-2 px-4 py-2 bg-surface-raised border-b border-border overflow-x-auto shrink-0">
          {slotChips.map((chip, i) => (
            <span key={i} className="flex items-center h-7 px-2.5 bg-primary-100 rounded-full text-body-2 text-primary whitespace-nowrap shrink-0">
              {chip.label}
            </span>
          ))}
        </div>
      )}

      {/* 채팅 메시지 */}
      <div className="flex-1 overflow-y-auto min-h-0 px-4 py-4 flex flex-col gap-3">
        {messages.map(msg => {
          if (msg.variant === 'confirm' && msg.data) {
            return (
              <div key={msg.id} className="flex justify-start">
                <AiAvatar />
                <div className="flex-1 max-w-[85%]">
                  <ConfirmCard
                    data={msg.data}
                    confirmed={confirmTapped}
                    onConfirm={handleConfirmTap}
                    onChangeWithdrawal={() => setWithdrawalPickerOpen(true)}
                  />
                </div>
              </div>
            )
          }

          if (msg.variant === 'complete' && msg.data) {
            return (
              <div key={msg.id} className="flex justify-start">
                <AiAvatar />
                <div className="flex-1 max-w-[85%]">
                  <CompleteCard data={msg.data} />
                </div>
              </div>
            )
          }

          if (msg.role === 'agent') {
            return (
              <div key={msg.id} className="flex justify-start">
                <AiAvatar />
                <div className="flex flex-col gap-2 max-w-[80%]">
                  <div className="px-3 py-2 bg-surface-raised text-content rounded-xl rounded-tl-sm text-body-2 leading-body whitespace-pre-wrap break-words">
                    {msg.text}
                  </div>
                  {msg.quickPicks && msg.quickPicks.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {msg.quickPicks.map((pick, i) => (
                        <button
                          key={i}
                          onClick={() => handleQuickPick(pick)}
                          disabled={isTyping}
                          className="flex items-center gap-1 h-8 px-3 bg-surface border border-border rounded-full text-caption-1 text-content tracking-korean whitespace-nowrap disabled:opacity-40"
                        >
                          <span className="font-medium">{pick.name}</span>
                          <span className="text-content-disabled">·</span>
                          <span className="text-content-subtle">{pick.bank.replace('은행', '').replace('뱅크', '')}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          }

          return (
            <div key={msg.id} className="flex justify-end">
              <div className="max-w-[75%] px-3 py-2 rounded-xl text-body-2 leading-body whitespace-pre-wrap break-words bg-primary text-content-inverse rounded-tr-sm">
                {msg.text}
              </div>
            </div>
          )
        })}

        {/* 타이핑 인디케이터 */}
        {isTyping && (
          <div className="flex justify-start">
            <AiAvatar />
            <div className="px-4 py-3 bg-surface-raised rounded-xl rounded-tl-sm">
              <div className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-content-disabled animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-content-disabled animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-content-disabled animate-bounce" />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* N_TR_AI_010103: 수취인 후보 선택 카드 */}
      {showCandidates && (
        <div className="px-4 pb-3 flex flex-col gap-2 shrink-0">
          {candidates.map((c, i) => (
            <button
              key={i}
              onClick={() => handleSelectCandidate(c)}
              className="flex items-center gap-3 px-4 py-3 bg-surface border border-border rounded-xl text-left"
            >
              <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary text-caption-1 font-semibold shrink-0">
                {c.bank.slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-body-2 font-semibold text-content tracking-korean">{c.name}</p>
                <p className="text-caption-1 text-content-subtle tracking-korean truncate">{c.bank} {c.accountNumber}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-content-subtle"/>
              </svg>
            </button>
          ))}
        </div>
      )}

      {/* E010104_02: 예금주 불일치 확인 옵션 */}
      {showConfirmOptions && pendingConfirm && (
        <ConfirmOptionsBar confirm={pendingConfirm} />
      )}

      {/* 출금계좌 변경 바텀 시트 */}
      {withdrawalPickerOpen && (
        <WithdrawalPickerSheet
          onSelect={handleWithdrawalChange}
          onClose={() => setWithdrawalPickerOpen(false)}
        />
      )}

      {/* N_TR_AI_010106: 이체 완료 후 홈으로 버튼 */}
      {phase === 'complete' && (
        <div className="px-5 pb-2 shrink-0">
          <button
            onClick={onBack}
            className="w-full h-12 bg-primary rounded-xl text-body-1 font-semibold text-content-inverse tracking-korean"
          >
            홈으로
          </button>
        </div>
      )}

      {/* 입력창 (collecting 단계만 활성) */}
      {inputVisible && (
        <div className="flex items-center gap-2 px-4 pb-4 pt-2 border-t border-border shrink-0">
          <input
            className="flex-1 h-10 px-4 bg-surface-raised rounded-full text-body-2 text-content outline-none tracking-korean placeholder:text-content-disabled"
            placeholder="메시지를 입력하세요"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            disabled={isTyping}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              input.trim() && !isTyping
                ? 'bg-primary text-content-inverse'
                : 'bg-surface-overlay text-content-disabled'
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 14V4M9 4L5 8M9 4l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      )}

      {/* 홈바 */}
      <div className="h-6 flex items-center justify-center shrink-0">
        <div className="w-32 h-1 rounded-full bg-content opacity-20" />
      </div>

    </div>
  )
}
