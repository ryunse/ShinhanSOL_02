import { useState } from 'react'
import { AppBar } from '../../components/AppBar'
import { PrimaryButton } from '../../components/PrimaryButton'
import type { TransferData } from './types'
import { formatAmount } from './aiEngine'

interface TransferAuthScreenProps {
  data: TransferData
  onComplete: () => void
  onBack: () => void
}

export function TransferAuthScreen({ data, onComplete, onBack }: TransferAuthScreenProps) {
  const [loading, setLoading] = useState(false)

  async function handleAuth() {
    setLoading(true)
    await new Promise(r => setTimeout(r, 1500))
    onComplete()
  }

  return (
    <div className="flex flex-col h-full bg-surface">

      {/* 상태바 */}
      <div className="h-11 flex items-center justify-between px-5 shrink-0">
        <span className="text-caption-1 font-semibold text-content">9:41</span>
        <span className="text-caption-2 font-semibold text-content">100%</span>
      </div>

      <AppBar title="이체 인증" onBack={onBack} />

      <div className="flex-1 flex flex-col items-center px-5 pt-12 overflow-y-auto min-h-0">

        {/* 자물쇠 아이콘 */}
        <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center mb-6">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="5" y="13" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" className="text-primary"/>
            <path d="M9 13V9a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-primary"/>
            <circle cx="14" cy="19" r="1.5" fill="currentColor" className="text-primary"/>
          </svg>
        </div>

        <h2 className="text-title-2 font-semibold text-content tracking-korean mb-2">이체 인증</h2>
        <p className="text-body-2 text-content-subtle tracking-korean text-center mb-8">
          사용자 인증 후 이체가 진행됩니다
        </p>

        {/* 이체 요약 */}
        <div className="w-full bg-surface-raised rounded-xl px-5 py-4 mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-body-2 text-content-subtle tracking-korean">{data.bankName}</span>
            <span className="text-body-2 text-content tracking-korean">{data.accountNumber}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-body-2 text-content-subtle tracking-korean">{data.accountHolder}</span>
            <span className="text-title-3 font-semibold text-primary tracking-korean">
              {formatAmount(data.amount)}
            </span>
          </div>
        </div>

        {/* 간편인증 안내 */}
        <div className="w-full flex items-center gap-3 bg-surface border border-border rounded-xl px-5 py-4">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 2a4 4 0 100 8 4 4 0 000-8z" stroke="currentColor" strokeWidth="1.5" className="text-primary"/>
              <path d="M3 18a7 7 0 0114 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-primary"/>
            </svg>
          </div>
          <div>
            <p className="text-body-2 font-semibold text-content tracking-korean">간편 인증</p>
            <p className="text-caption-1 text-content-subtle tracking-korean">
              {loading ? '인증 처리 중...' : '버튼을 눌러 인증을 완료하세요'}
            </p>
          </div>
        </div>

      </div>

      <div className="shrink-0 px-5 pt-3 pb-2 bg-surface">
        <PrimaryButton
          label={loading ? '인증 중...' : '인증 완료'}
          disabled={loading}
          onClick={handleAuth}
        />
        <div className="flex justify-center mt-3">
          <div className="w-32 h-1 rounded-full bg-content opacity-20" />
        </div>
      </div>

    </div>
  )
}
