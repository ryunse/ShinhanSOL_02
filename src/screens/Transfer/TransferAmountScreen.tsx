import { useState } from 'react'
import { AppBar } from '../../components/AppBar'
import { PrimaryButton } from '../../components/PrimaryButton'
import { AlertModal } from '../../components/AlertModal'
import { NumericKeypad } from '../../components/NumericKeypad'
import { myAccounts, SINGLE_TRANSFER_LIMIT } from './mockData'
import { formatAmount } from '../AiTransfer/aiEngine'
import type { TransferStep1Slots } from './TransferScreen'

const SHORTCUTS = [
  { label: '+1만',  delta: 10000    },
  { label: '+5만',  delta: 50000    },
  { label: '+10만', delta: 100000   },
  { label: '+100만', delta: 1000000 },
  { label: '전액',  delta: 'all' as const },
]

export interface TransferStep2Slots {
  withdrawalAccountId: string
  transferAmount: number
  isScheduled: boolean
  scheduledDate?: string
}

interface TransferAmountScreenProps {
  step1: TransferStep1Slots
  onNext: (slots: TransferStep2Slots) => void
  onBack: () => void
  onGoHome: () => void
}

export function TransferAmountScreen({ step1, onNext, onBack, onGoHome }: TransferAmountScreenProps) {
  const [selectedAccountId, setSelectedAccountId] = useState(myAccounts[0].id)
  const [amountStr, setAmountStr]                 = useState('')
  const [isScheduled, setIsScheduled]             = useState(false)
  const [showAccountPicker, setShowAccountPicker] = useState(false)
  const [showExitAlert, setShowExitAlert]         = useState(false)
  const [showLimitAlert, setShowLimitAlert]       = useState(false)

  const selectedAccount = myAccounts.find(a => a.id === selectedAccountId) ?? myAccounts[0]
  const availableBalance = selectedAccount.availableBalance
  const amount = amountStr ? parseInt(amountStr, 10) : 0

  const isInsufficient  = amount > 0 && amount > availableBalance && !isScheduled
  const isLimitExceeded = amount > SINGLE_TRANSFER_LIMIT
  const canProceed      = amount > 0 && !isInsufficient

  function handleKey(key: string) {
    if (key === 'backspace') {
      setAmountStr(p => p.slice(0, -1))
      return
    }
    setAmountStr(prev => {
      const append = key === '00' ? '00' : key
      if (!prev && (append === '0' || append === '00')) return prev
      const next = prev + append
      if (next.length > 10) return prev
      return next
    })
  }

  function handleShortcut(delta: number | 'all') {
    const next = delta === 'all' ? availableBalance : amount + delta
    setAmountStr(String(next))
    setIsScheduled(false)
  }

  function handleScheduledOffer() {
    setIsScheduled(true)
  }

  function handleAccountChange(id: string) {
    setSelectedAccountId(id)
    setShowAccountPicker(false)
    setIsScheduled(false)
  }

  function handleComplete() {
    if (!canProceed) return
    if (isLimitExceeded) {
      setShowLimitAlert(true)
      return
    }
    onNext({ withdrawalAccountId: selectedAccountId, transferAmount: amount, isScheduled })
  }

  return (
    <div className="flex flex-col h-full bg-surface">

      {/* 상태바 */}
      <div className="h-11 flex items-center justify-between px-5 shrink-0">
        <span className="text-caption-1 font-semibold text-content">9:41</span>
        <span className="text-caption-2 font-semibold text-content">100%</span>
      </div>

      {/* 앱바 */}
      <AppBar
        title="계좌이체"
        onBack={() => setShowExitAlert(true)}
        onHome={onGoHome}
      />

      {/* 스크롤 콘텐츠 */}
      <div className="flex-1 overflow-y-auto min-h-0 px-5 pt-4">

        {/* 수취인 요약 (step1에서 전달) */}
        <div className="flex items-center gap-2 py-3 border-b border-border mb-4">
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary text-caption-2 font-semibold shrink-0">
            {step1.recipientBank.slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-body-1 font-semibold text-content truncate">{step1.recipientName || '수취인'}</p>
            <p className="text-body-2 text-content-disabled truncate">{step1.recipientBank} {step1.recipientAccount}</p>
          </div>
        </div>

        {/* 출금계좌 선택 */}
        <div className="relative mb-5">
          <button
            onClick={() => setShowAccountPicker(o => !o)}
            className="w-full h-14 border border-border rounded-xl px-4 flex items-center bg-surface"
          >
            <div className="flex-1 text-left">
              <p className="text-caption-1 text-content-subtle">출금계좌</p>
              <p className="text-body-2 font-semibold text-content">{selectedAccount.bankName} {selectedAccount.maskedNumber}</p>
            </div>
            <p className="text-body-2 text-content-subtle mr-2">{availableBalance.toLocaleString()}원</p>
            <svg
              className={`transition-transform duration-150 text-content-subtle shrink-0 ${showAccountPicker ? 'rotate-180' : ''}`}
              width="20" height="20" viewBox="0 0 20 20" fill="none"
            >
              <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {showAccountPicker && (
            <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-surface border border-border rounded-xl shadow-base overflow-hidden">
              {myAccounts.map(acc => (
                <button
                  key={acc.id}
                  onClick={() => handleAccountChange(acc.id)}
                  className={`w-full flex items-center justify-between px-4 h-14 text-left hover:bg-surface-raised ${acc.id === selectedAccountId ? 'bg-surface-raised' : ''}`}
                >
                  <div>
                    <p className="text-body-2 font-semibold text-content">{acc.bankName} {acc.maskedNumber}</p>
                  </div>
                  <p className="text-body-2 text-content-subtle">{acc.availableBalance.toLocaleString()}원</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 금액 표시 영역 */}
        <div className="py-4 text-center">
          <p className="text-caption-1 text-content-subtle mb-2 tracking-korean">이체금액</p>
          <p className={`text-4xl font-bold tracking-tight ${
            isInsufficient ? 'text-error' : amount > 0 ? 'text-content' : 'text-content-disabled'
          }`}>
            {amount > 0 ? amount.toLocaleString() : '0'}원
          </p>
          {amount > 0 && (
            <p className={`text-body-2 mt-1 ${isInsufficient ? 'text-error' : 'text-content-subtle'}`}>
              {formatAmount(amount)}
            </p>
          )}
        </div>

        {/* 이체가능금액 / 에러 */}
        <div className="mb-4">
          {isInsufficient ? (
            <div className="flex items-center justify-between">
              <span className="text-body-2 text-error tracking-korean">이체가능금액이 부족합니다.</span>
              <button onClick={handleScheduledOffer} className="text-body-2 text-primary underline tracking-korean">
                예약이체를 하시겠어요?
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-caption-1 text-content-subtle tracking-korean">이체가능금액</span>
              <span className="text-body-2 text-content tracking-korean">{availableBalance.toLocaleString()}원</span>
            </div>
          )}
          {isScheduled && (
            <p className="mt-1 text-caption-1 text-primary tracking-korean">예약이체로 전환되었습니다.</p>
          )}
        </div>

        {/* 단축버튼 */}
        <div className="flex gap-1.5 mb-4">
          {SHORTCUTS.map(({ label, delta }) => (
            <button
              key={label}
              onClick={() => handleShortcut(delta)}
              className="flex-1 h-9 bg-surface-raised rounded-lg text-body-2 font-semibold text-content-subtle active:bg-surface-overlay transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 키패드 + 완료 버튼 (고정) */}
      <div className="shrink-0 px-5 pb-2 bg-surface">
        <div className="mb-3">
          <NumericKeypad onKey={handleKey} />
        </div>
        <PrimaryButton
          label="완료"
          disabled={!canProceed}
          onClick={handleComplete}
        />
        <div className="flex justify-center mt-3">
          <div className="w-32 h-1 rounded-full bg-content opacity-20" />
        </div>
      </div>

      {/* 이탈 알럿 */}
      <AlertModal
        open={showExitAlert}
        message="이체를 중단하시겠어요?"
        subMessage="작성된 내용은 저장되지 않습니다."
        confirmLabel="중단"
        cancelLabel="계속 이체"
        onConfirm={() => { setShowExitAlert(false); onBack() }}
        onCancel={() => setShowExitAlert(false)}
      />

      {/* 이체한도 초과 안내 (N_TR_100102_P01 플레이스홀더) */}
      <AlertModal
        open={showLimitAlert}
        message={`1회 이체한도(${SINGLE_TRANSFER_LIMIT.toLocaleString()}원)를 초과했습니다.`}
        subMessage="이체한도를 변경하거나 금액을 조정해 주세요."
        confirmLabel="이체한도 변경"
        cancelLabel="닫기"
        onConfirm={() => setShowLimitAlert(false)}
        onCancel={() => setShowLimitAlert(false)}
      />
    </div>
  )
}
