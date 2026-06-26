import { useState } from 'react'

const bankList = [
  '신한은행', 'KB국민은행', '우리은행', '하나은행', 'IBK기업은행', 'NH농협은행',
  'SC제일은행', '카카오뱅크', '토스뱅크', '케이뱅크', '대구은행', '부산은행',
  '광주은행', '경남은행', '전북은행', '제주은행', '수협은행', '새마을금고',
]

const securitiesList = [
  '신한투자증권', '교보증권', '다올투자증권', '대신증권', '메리츠증권', '미래에셋증권',
  '부국증권', '삼성증권', '상상인증권', '신영증권', '에스케이증권', '유안타증권',
  '유진투자증권', '이베스트투자증권', '카카오페이증권', '케이프투자증권', '키움증권', '토스증권',
  '한국포스증권', '하나증권', '하이투자증권', '한국투자증권', '한화투자증권', '현대차증권',
  'BNK투자증권', 'DB투자증권', 'IBK투자증권', 'KB증권', 'NH투자증권',
]

interface BankBottomSheetProps {
  open: boolean
  onClose: () => void
  onChange: (v: string) => void
}

export function BankBottomSheet({ open, onClose, onChange }: BankBottomSheetProps) {
  const [tab, setTab] = useState(0)

  if (!open) return null

  const items = tab === 0 ? bankList : securitiesList

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-surface rounded-tl-xl rounded-tr-xl flex flex-col max-h-[90%]">

        {/* 타이틀 */}
        <div className="flex items-center h-14 px-5 shrink-0">
          <span className="flex-1 text-title-3 font-semibold text-content tracking-korean">
            은행/증권사 선택
          </span>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center text-content"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* 탭 */}
        <div className="flex h-12 shrink-0">
          {(['은행', '증권사'] as const).map((label, i) => (
            <button
              key={label}
              onClick={() => setTab(i)}
              className={`flex-1 flex flex-col items-center justify-end text-title-3 font-semibold tracking-korean ${
                tab === i ? 'text-content' : 'text-content-subtle'
              }`}
            >
              <span className="pb-2">{label}</span>
              <div className={`h-0.5 w-full transition-colors ${tab === i ? 'bg-content' : 'bg-transparent'}`} />
            </button>
          ))}
        </div>
        <div className="h-px bg-border shrink-0" />

        {/* 목록 — 2열 */}
        <div className="overflow-y-auto flex-1 min-h-0">
          <div className="flex flex-wrap">
            {items.map(name => (
              <button
                key={name}
                onClick={() => { onChange(name); onClose() }}
                className="w-1/2 flex items-center gap-2 px-5 py-3 text-left"
              >
                <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-primary text-caption-2 font-semibold shrink-0">
                  {name.slice(0, 1)}
                </div>
                <span className="text-body-1 text-content tracking-korean truncate">{name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 홈바 */}
        <div className="h-8 flex items-center justify-center shrink-0">
          <div className="w-32 h-1 rounded-full bg-content opacity-20" />
        </div>
      </div>
    </div>
  )
}
