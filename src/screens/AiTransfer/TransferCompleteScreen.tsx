import { PrimaryButton } from '../../components/PrimaryButton'
import type { TransferData } from './types'
import { formatAmount } from './aiEngine'

interface TransferCompleteScreenProps {
  data: TransferData
  onHome: () => void
}

export function TransferCompleteScreen({ data, onHome }: TransferCompleteScreenProps) {
  return (
    <div className="flex flex-col h-full bg-surface">

      {/* 상태바 */}
      <div className="h-11 flex items-center justify-between px-5 shrink-0">
        <span className="text-caption-1 font-semibold text-content">9:41</span>
        <span className="text-caption-2 font-semibold text-content">100%</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-5 overflow-y-auto min-h-0">

        {/* 성공 아이콘 */}
        <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mb-6">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <path d="M9 18l6 6 12-12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <h2 className="text-title-1 font-bold text-content tracking-korean mb-2">이체 완료</h2>
        <p className="text-body-2 text-content-subtle tracking-korean mb-10">
          이체가 정상적으로 처리되었습니다
        </p>

        {/* 이체 요약 카드 */}
        <div className="w-full bg-surface-raised rounded-2xl px-6 py-6 mb-4">
          <div className="text-center mb-6">
            <p className="text-body-2 text-content-subtle tracking-korean mb-1">
              {data.bankName} {data.accountHolder}
            </p>
            <p className="text-headline-1 font-bold text-content tracking-korean">
              {formatAmount(data.amount)}
            </p>
          </div>

          <div className="h-px bg-border mb-4" />

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-body-2 text-content-subtle tracking-korean">받는 계좌</span>
              <span className="text-body-2 text-content tracking-korean">{data.accountNumber}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-body-2 text-content-subtle tracking-korean">출금계좌</span>
              <span className="text-body-2 text-content tracking-korean">
                {data.withdrawalAccount} {data.withdrawalAccountNumber}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-body-2 text-content-subtle tracking-korean">수수료</span>
              <span className="text-body-2 text-content tracking-korean">
                {data.fee === 0 ? '면제' : `${data.fee.toLocaleString()}원`}
              </span>
            </div>
          </div>
        </div>

      </div>

      <div className="shrink-0 px-5 pt-3 pb-2 bg-surface">
        <PrimaryButton label="홈으로" onClick={onHome} />
        <div className="flex justify-center mt-3">
          <div className="w-32 h-1 rounded-full bg-content opacity-20" />
        </div>
      </div>

    </div>
  )
}
