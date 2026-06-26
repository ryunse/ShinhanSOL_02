import { AppBar } from '../../components/AppBar'
import { PrimaryButton } from '../../components/PrimaryButton'
import type { TransferData } from './types'
import { formatAmount } from './aiEngine'

interface TransferConfirmScreenProps {
  data: TransferData
  onConfirm: () => void
  onBack: () => void
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-border last:border-b-0">
      <span className="text-body-2 text-content-subtle tracking-korean">{label}</span>
      <span className={`text-body-1 font-semibold tracking-korean ${highlight ? 'text-primary' : 'text-content'}`}>
        {value}
      </span>
    </div>
  )
}

export function TransferConfirmScreen({ data, onConfirm, onBack }: TransferConfirmScreenProps) {
  const { bankName, accountNumber, accountHolder, amount, withdrawalAccount, withdrawalAccountNumber, fee } = data

  return (
    <div className="flex flex-col h-full bg-surface">

      {/* 상태바 */}
      <div className="h-11 flex items-center justify-between px-5 shrink-0">
        <span className="text-caption-1 font-semibold text-content">9:41</span>
        <span className="text-caption-2 font-semibold text-content">100%</span>
      </div>

      <AppBar title="이체 확인" onBack={onBack} />

      <div className="flex-1 overflow-y-auto min-h-0 px-5 pt-6">

        {/* AI 안내 */}
        <div className="flex items-start gap-2 bg-primary-100 rounded-xl px-4 py-3 mb-6">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-0.5">
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.2" className="text-primary"/>
            <path d="M8 11V7.5M8 5.5v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className="text-primary"/>
          </svg>
          <p className="text-body-2 text-primary leading-body tracking-korean">
            AI가 입력한 이체정보입니다. 받는 사람, 계좌번호, 금액을 확인한 후 이체를 진행해 주세요.
          </p>
        </div>

        {/* 이체 정보 카드 */}
        <div className="bg-surface border border-border rounded-xl px-5 mb-4">
          <Row label="출금계좌" value={`${withdrawalAccount} ${withdrawalAccountNumber}`} />
          <Row label="입금은행" value={bankName} />
          <Row label="입금계좌" value={accountNumber} />
          <Row label="예금주" value={accountHolder} />
          <Row label="이체금액" value={formatAmount(amount)} highlight />
          <Row label="수수료" value={fee === 0 ? '면제' : `${fee.toLocaleString()}원`} />
        </div>

        {/* 통장 메모 */}
        <div className="bg-surface border border-border rounded-xl px-5 mb-6">
          <div className="flex items-center justify-between py-4 border-b border-border">
            <span className="text-body-2 text-content-subtle tracking-korean">받는 분 통장 표시</span>
            <span className="text-body-2 text-content-disabled tracking-korean">미입력</span>
          </div>
          <div className="flex items-center justify-between py-4">
            <span className="text-body-2 text-content-subtle tracking-korean">내 통장 메모</span>
            <span className="text-body-2 text-content-disabled tracking-korean">미입력</span>
          </div>
        </div>

      </div>

      {/* 이체하기 버튼 */}
      <div className="shrink-0 px-5 pt-3 pb-2 bg-surface">
        <PrimaryButton label="이체하기" onClick={onConfirm} />
        <div className="flex justify-center mt-3">
          <div className="w-32 h-1 rounded-full bg-content opacity-20" />
        </div>
      </div>

    </div>
  )
}
